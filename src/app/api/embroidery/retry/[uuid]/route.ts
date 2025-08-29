import { NextRequest } from "next/server";
import { respData, respErr } from "@/lib/resp";
import { getUserUuid } from "@/services/user";
import { EmbroideryService } from "@/services/embroidery";

export async function POST(
  request: NextRequest,
  { params }: { params: { uuid: string } }
) {
  try {
    const userUuid = await getUserUuid();
    if (!userUuid) {
      return respErr("Authentication required");
    }

    const projectUuid = params.uuid;
    if (!projectUuid) {
      return respErr("Project UUID is required");
    }

    const result = await EmbroideryService.retryProcessing(projectUuid, userUuid);

    // Start processing asynchronously
    EmbroideryService.startProcessing(projectUuid).catch(error => {
      console.error("Background retry processing failed:", error);
    });

    return respData(result);

  } catch (error) {
    console.error("Error retrying project processing:", error);
    if (error instanceof Error) {
      if (error.message === "Project not found") {
        return respErr("Project not found", 404);
      }
      if (error.message === "Access denied") {
        return respErr("Access denied", 403);
      }
      if (error.message === "Project is not in failed state") {
        return respErr("Project is not in failed state", 400);
      }
    }
    return respErr("Failed to retry processing");
  }
}