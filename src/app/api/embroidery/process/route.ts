import { NextRequest } from "next/server";
import { respData, respErr } from "@/lib/resp";
import { getUserUuid } from "@/services/user";
import { ProcessingOrchestrator } from "@/ai-agents/orchestrator";
import { findEmbroideryProjectByUuid } from "@/models/embroidery";
import { getSystemFabricPresets } from "@/models/embroidery";
import { EmbroideryFileFormat } from "@/types/embroidery";

export async function POST(request: NextRequest) {
  try {
    const userUuid = await getUserUuid();
    if (!userUuid) {
      return respErr("Authentication required");
    }

    const { projectUuid, targetFormat } = await request.json();

    if (!projectUuid) {
      return respErr("Project UUID is required");
    }

    // Validate target format
    const validFormats: EmbroideryFileFormat[] = ["DST", "PES", "EXP", "JEF"];
    if (targetFormat && !validFormats.includes(targetFormat)) {
      return respErr("Invalid target format");
    }

    // Get project details
    const project = await findEmbroideryProjectByUuid(projectUuid);
    if (!project) {
      return respErr("Project not found");
    }

    // Verify ownership
    if (project.user_uuid !== userUuid) {
      return respErr("Access denied");
    }

    // Check if already processing
    if (project.processing_status === "processing") {
      return respErr("Project is already being processed");
    }

    if (project.processing_status === "completed") {
      return respErr("Project is already completed");
    }

    // Parse parameters
    const parameters = project.parameters ? JSON.parse(project.parameters) : null;
    if (!parameters) {
      return respErr("Project parameters not found");
    }

    // Get fabric preset if specified
    let fabricPreset = undefined;
    if (project.fabric_preset) {
      const presets = await getSystemFabricPresets();
      fabricPreset = presets.find(p => p.preset_name === project.fabric_preset);
    }

    // Get image buffer (in a real implementation, this would fetch from storage)
    if (!project.original_image_url) {
      return respErr("Original image not found");
    }

    // Mock image buffer for demonstration
    const imageBuffer = Buffer.from("mock-image-data");
    
    // Start processing asynchronously
    ProcessingOrchestrator.processEmbroideryProject(
      projectUuid,
      imageBuffer,
      project.original_image_url,
      parameters,
      targetFormat || "DST",
      fabricPreset as any
    ).catch(error => {
      console.error("Background processing failed:", error);
    });

    return respData({
      message: "Processing started successfully",
      projectUuid,
      targetFormat: targetFormat || "DST",
      estimatedTime: "5-10 minutes",
    });

  } catch (error) {
    console.error("Error starting embroidery processing:", error);
    return respErr("Failed to start processing");
  }
}