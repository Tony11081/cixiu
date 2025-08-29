import { NextRequest, NextResponse } from "next/server";
import { respData, respErr } from "@/lib/resp";
import { getUserUuid } from "@/services/user";
import { insertEmbroideryProject } from "@/models/embroidery";
import { ProcessingParameters } from "@/types/embroidery";
import { newStorage } from "@/lib/storage";
import { getUuid } from "@/lib/hash";
import Redis from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
});

export async function POST(request: NextRequest) {
  try {
    const userUuid = await getUserUuid();
    if (!userUuid) {
      return respErr("Authentication required");
    }

    const formData = await request.formData();
    const file = formData.get("image") as File;
    const projectName = formData.get("projectName") as string;
    const parametersStr = formData.get("parameters") as string;
    const fabricPreset = formData.get("fabricPreset") as string;

    if (!file || !projectName || !parametersStr) {
      return respErr("Missing required fields");
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return respErr("Invalid file type. Only images are allowed.");
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return respErr("File size too large. Maximum 10MB allowed.");
    }

    // Parse and validate parameters
    let parameters: ProcessingParameters;
    try {
      parameters = JSON.parse(parametersStr);
    } catch (error) {
      return respErr("Invalid parameters format");
    }

    if (!parameters.colorCount || parameters.colorCount < 2 || parameters.colorCount > 12) {
      return respErr("Color count must be between 2 and 12");
    }

    if (!parameters.maxWidth || !parameters.maxHeight) {
      return respErr("Design dimensions are required");
    }

    if (parameters.maxWidth > 360 || parameters.maxHeight > 200) {
      return respErr("Design dimensions exceed maximum limits (360x200mm)");
    }

    // Upload file to storage
    const projectUuid = getUuid();
    const storage = newStorage();
    const imageKey = `embroidery/${projectUuid}/original_${file.name}`;
    const imageBuffer = Buffer.from(await file.arrayBuffer());
    
    const uploadResult = await storage.uploadFile({
      body: imageBuffer,
      key: imageKey,
      contentType: file.type,
      disposition: "inline",
    });

    // Create project record
    const project = await insertEmbroideryProject({
      uuid: projectUuid,
      user_uuid: userUuid,
      project_name: projectName,
      original_image_url: uploadResult.url,
      original_filename: file.name,
      original_file_size: file.size,
      file_format: parameters.stitchTypes.includes("satin") ? "DST" : "PES",
      processing_status: "pending",
      processing_stage: "init",
      processing_progress: 0,
      parameters: JSON.stringify(parameters),
      fabric_preset: fabricPreset || undefined,
      created_at: new Date(),
      updated_at: new Date(),
    });

    if (!project) {
      return respErr("Failed to create project");
    }

    // Queue initial processing job
    await redis.lpush('processing:initialization', JSON.stringify({
      projectUuid,
      stage: 'initialization',
      inputData: {
        imageUrl: uploadResult.url,
        parameters,
        fabricPreset: fabricPreset || undefined,
      },
      retryCount: 0,
      createdAt: new Date(),
    }));

    // Publish project created event
    await redis.publish('project-events', JSON.stringify({
      type: 'ProjectCreated',
      projectUuid,
      payload: { projectName, parameters },
      timestamp: new Date(),
    }));

    return respData({
      projectUuid: project.uuid,
      status: "queued",
      message: "Project created and queued for processing"
    });

  } catch (error) {
    console.error("Error uploading embroidery project:", error);
    return respErr("Failed to upload project");
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}