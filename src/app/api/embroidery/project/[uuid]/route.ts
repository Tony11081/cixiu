import { NextRequest, NextResponse } from "next/server";
import { respData, respErr } from "@/lib/resp";
import { getUserUuid } from "@/services/user";
import { EmbroideryService } from "@/services/embroidery";

export async function GET(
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

    const projectDetails = await EmbroideryService.getProjectDetails(
      projectUuid,
      userUuid
    );

    return respData(projectDetails);

  } catch (error) {
    console.error("Error getting project details:", error);
    if (error instanceof Error) {
      if (error.message === "Project not found") {
        return new Response(JSON.stringify({ code: -1, message: "Project not found" }), { status: 404 });
      }
      if (error.message === "Access denied") {
        return new Response(JSON.stringify({ code: -1, message: "Access denied" }), { status: 403 });
      }
    }
    return respErr("Failed to get project details");
  }
}

export async function DELETE(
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

    const result = await EmbroideryService.deleteProject(projectUuid, userUuid);

    return respData(result);

  } catch (error) {
    console.error("Error deleting project:", error);
    if (error instanceof Error) {
      if (error.message === "Project not found") {
        return new Response(JSON.stringify({ code: -1, message: "Project not found" }), { status: 404 });
      }
      if (error.message === "Access denied") {
        return new Response(JSON.stringify({ code: -1, message: "Access denied" }), { status: 403 });
      }
    }
    return respErr("Failed to delete project");
  }
}