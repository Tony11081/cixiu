import { NextRequest } from "next/server";
import { respData, respErr } from "@/lib/resp";
import { getUserUuid } from "@/services/user";
import { findEmbroideryProjectByUuid, getProjectProcessingLogs } from "@/models/embroidery";
import Redis from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  const userUuid = await getUserUuid();
  if (!userUuid) {
    return respErr("Authentication required");
  }

  const { uuid: projectUuid } = await params;
  if (!projectUuid) {
    return respErr("Project UUID is required");
  }

  // Check for SSE request
  const acceptHeader = request.headers.get('accept');
  if (acceptHeader?.includes('text/event-stream')) {
    return handleSSE(request, projectUuid, userUuid);
  }

  // Regular status request
  try {
    const project = await findEmbroideryProjectByUuid(projectUuid);
    if (!project) {
      return new Response(JSON.stringify({ code: -1, message: "Project not found" }), { status: 404 });
    }

    if (project.user_uuid !== userUuid) {
      return new Response(JSON.stringify({ code: -1, message: "Access denied" }), { status: 403 });
    }

    const logs = await getProjectProcessingLogs(projectUuid);

    return respData({
      project: {
        ...project,
        parameters: project.parameters ? JSON.parse(project.parameters) : null,
        ai_analysis: project.ai_analysis ? JSON.parse(project.ai_analysis) : null,
      },
      logs: logs.map(log => ({
        ...log,
        processing_data: log.processing_data ? JSON.parse(log.processing_data) : null,
      })),
    });

  } catch (error) {
    console.error("Error getting project status:", error);
    return respErr("Failed to get project status");
  }
}

async function handleSSE(request: NextRequest, projectUuid: string, userUuid: string) {
  // Verify project ownership first
  const project = await findEmbroideryProjectByUuid(projectUuid);
  if (!project || project.user_uuid !== userUuid) {
    return new Response(JSON.stringify({ code: -1, message: "Access denied" }), { status: 403 });
  }

  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    start(controller) {
      // Subscribe to project events
      const subscriber = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      });

      subscriber.subscribe('project-events');
      
      subscriber.on('message', (channel, message) => {
        try {
          const event = JSON.parse(message);
          
          // Filter events for this project
          if (event.projectUuid === projectUuid) {
            const sseMessage = `data: ${JSON.stringify({
              type: event.type,
              stage: event.stage,
              payload: event.payload,
              timestamp: event.timestamp,
            })}\n\n`;
            
            controller.enqueue(encoder.encode(sseMessage));
          }
        } catch (error) {
          console.error('Error processing SSE event:', error);
        }
      });

      // Send initial status
      findEmbroideryProjectByUuid(projectUuid).then(currentProject => {
        if (currentProject) {
          const initialMessage = `data: ${JSON.stringify({
            type: 'InitialStatus',
            stage: currentProject.processing_stage,
            payload: {
              status: currentProject.processing_status,
              progress: currentProject.processing_progress,
            },
            timestamp: new Date(),
          })}\n\n`;
          
          controller.enqueue(encoder.encode(initialMessage));
        }
      });

      // Cleanup on close
      request.signal.addEventListener('abort', () => {
        subscriber.quit();
        controller.close();
      });

      // Keep-alive ping every 30 seconds
      const keepAlive = setInterval(() => {
        controller.enqueue(encoder.encode(': keep-alive\n\n'));
      }, 30000);

      request.signal.addEventListener('abort', () => {
        clearInterval(keepAlive);
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    },
  });
}