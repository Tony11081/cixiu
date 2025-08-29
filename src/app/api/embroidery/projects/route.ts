import { NextRequest } from "next/server";
import { respData, respErr } from "@/lib/resp";
import { getUserUuid } from "@/services/user";
import { EmbroideryService } from "@/services/embroidery";

export async function GET(request: NextRequest) {
  try {
    const userUuid = await getUserUuid();
    if (!userUuid) {
      return respErr("Authentication required");
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      return respErr("Invalid pagination parameters");
    }

    const projects = await EmbroideryService.getUserProjects(
      userUuid,
      page,
      limit
    );

    return respData({
      projects,
      pagination: {
        page,
        limit,
        total: projects.length,
        hasMore: projects.length === limit,
      },
    });

  } catch (error) {
    console.error("Error getting user projects:", error);
    return respErr("Failed to get projects");
  }
}