import { NextRequest } from "next/server";
import { respData, respErr } from "@/lib/resp";
import { getUserUuid } from "@/services/user";
import { EmbroideryService } from "@/services/embroidery";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const userUuid = await getUserUuid();
    if (!userUuid) {
      return respErr("Authentication required");
    }

    const { uuid: projectUuid } = await params;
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
        return new Response(JSON.stringify({ code: -1, message: "Project not found" }), { status: 404 });
      }
      if (error.message === "Access denied") {
        return new Response(JSON.stringify({ code: -1, message: "Access denied" }), { status: 403 });
      }
      if (error.message === "Project is not in failed state") {
        return new Response(JSON.stringify({ code: -1, message: "Project is not in failed state" }), { status: 400 });
      }
    }
    return respErr("Failed to retry processing");
  }
}