import { embroideryProjects, fabricPresets, processingLogs } from "@/db/schema";
import { db } from "@/db";
import { desc, eq, and, gte, inArray } from "drizzle-orm";

// Embroidery project operations
export async function insertEmbroideryProject(
  data: typeof embroideryProjects.$inferInsert
): Promise<typeof embroideryProjects.$inferSelect | undefined> {
  const [project] = await db().insert(embroideryProjects).values(data).returning();
  return project;
}

export async function findEmbroideryProjectByUuid(
  uuid: string
): Promise<typeof embroideryProjects.$inferSelect | undefined> {
  const [project] = await db()
    .select()
    .from(embroideryProjects)
    .where(eq(embroideryProjects.uuid, uuid))
    .limit(1);

  return project;
}

export async function getUserEmbroideryProjects(
  userUuid: string,
  page: number = 1,
  limit: number = 20
): Promise<(typeof embroideryProjects.$inferSelect)[]> {
  const offset = (page - 1) * limit;

  const projects = await db()
    .select()
    .from(embroideryProjects)
    .where(eq(embroideryProjects.user_uuid, userUuid))
    .orderBy(desc(embroideryProjects.created_at))
    .limit(limit)
    .offset(offset);

  return projects;
}

export async function updateEmbroideryProjectStatus(
  uuid: string,
  status: string,
  stage?: string,
  progress?: number,
  errorMessage?: string
): Promise<typeof embroideryProjects.$inferSelect | undefined> {
  const updateData: any = {
    processing_status: status,
    updated_at: new Date(),
  };

  if (stage) updateData.processing_stage = stage;
  if (progress !== undefined) updateData.processing_progress = progress;
  if (errorMessage) updateData.error_message = errorMessage;
  if (status === "completed") updateData.completed_at = new Date();

  const [project] = await db()
    .update(embroideryProjects)
    .set(updateData)
    .where(eq(embroideryProjects.uuid, uuid))
    .returning();

  return project;
}

export async function updateEmbroideryProjectResults(
  uuid: string,
  data: {
    processed_image_url?: string;
    embroidery_file_url?: string;
    ai_analysis?: string;
    stitch_count?: number;
    thread_colors?: number;
    design_width_mm?: number;
    design_height_mm?: number;
    quality_score?: number;
    processing_time?: number;
  }
): Promise<typeof embroideryProjects.$inferSelect | undefined> {
  const [project] = await db()
    .update(embroideryProjects)
    .set({
      ...data,
      updated_at: new Date(),
    })
    .where(eq(embroideryProjects.uuid, uuid))
    .returning();

  return project;
}

export async function deleteEmbroideryProject(
  uuid: string,
  userUuid: string
): Promise<boolean> {
  const result = await db()
    .delete(embroideryProjects)
    .where(
      and(
        eq(embroideryProjects.uuid, uuid),
        eq(embroideryProjects.user_uuid, userUuid)
      )
    )
    .returning({ id: embroideryProjects.id });

  return result.length > 0;
}

// Fabric preset operations
export async function insertFabricPreset(
  data: typeof fabricPresets.$inferInsert
): Promise<typeof fabricPresets.$inferSelect | undefined> {
  const [preset] = await db().insert(fabricPresets).values(data).returning();
  return preset;
}

export async function getAllFabricPresets(): Promise<(typeof fabricPresets.$inferSelect)[]> {
  const presets = await db()
    .select()
    .from(fabricPresets)
    .orderBy(fabricPresets.fabric_type, fabricPresets.preset_name);

  return presets;
}

export async function getSystemFabricPresets(): Promise<(typeof fabricPresets.$inferSelect)[]> {
  const presets = await db()
    .select()
    .from(fabricPresets)
    .where(eq(fabricPresets.is_system_preset, true))
    .orderBy(fabricPresets.fabric_type, fabricPresets.preset_name);

  return presets;
}

export async function findFabricPresetByName(
  name: string
): Promise<typeof fabricPresets.$inferSelect | undefined> {
  const [preset] = await db()
    .select()
    .from(fabricPresets)
    .where(eq(fabricPresets.preset_name, name))
    .limit(1);

  return preset;
}

// Processing log operations
export async function insertProcessingLog(
  data: typeof processingLogs.$inferInsert
): Promise<typeof processingLogs.$inferSelect | undefined> {
  const [log] = await db().insert(processingLogs).values(data).returning();
  return log;
}

export async function getProjectProcessingLogs(
  projectUuid: string
): Promise<(typeof processingLogs.$inferSelect)[]> {
  const logs = await db()
    .select()
    .from(processingLogs)
    .where(eq(processingLogs.project_uuid, projectUuid))
    .orderBy(processingLogs.started_at);

  return logs;
}

export async function updateProcessingLog(
  id: number,
  data: {
    status?: string;
    message?: string;
    processing_data?: string;
    completed_at?: Date;
    error_details?: string;
  }
): Promise<typeof processingLogs.$inferSelect | undefined> {
  const [log] = await db()
    .update(processingLogs)
    .set(data)
    .where(eq(processingLogs.id, id))
    .returning();

  return log;
}

// Statistics and analytics
export async function getProjectStatistics(userUuid?: string) {
  const projects = await db()
    .select()
    .from(embroideryProjects)
    .where(userUuid ? eq(embroideryProjects.user_uuid, userUuid) : undefined);

  const total = projects.length;
  const completed = projects.filter(p => p.processing_status === "completed").length;
  const failed = projects.filter(p => p.processing_status === "failed").length;
  const processing = projects.filter(p => p.processing_status === "processing").length;

  const avgProcessingTime = projects
    .filter(p => p.processing_time)
    .reduce((sum, p) => sum + (p.processing_time || 0), 0) / 
    (projects.filter(p => p.processing_time).length || 1);

  const avgQualityScore = projects
    .filter(p => p.quality_score)
    .reduce((sum, p) => sum + (p.quality_score || 0), 0) / 
    (projects.filter(p => p.quality_score).length || 1);

  return {
    total,
    completed,
    failed,
    processing,
    pending: total - completed - failed - processing,
    successRate: total > 0 ? (completed / total) * 100 : 0,
    avgProcessingTime: Math.round(avgProcessingTime),
    avgQualityScore: Math.round(avgQualityScore),
  };
}

export async function getRecentProjects(
  limit: number = 10
): Promise<(typeof embroideryProjects.$inferSelect)[]> {
  const projects = await db()
    .select()
    .from(embroideryProjects)
    .orderBy(desc(embroideryProjects.created_at))
    .limit(limit);

  return projects;
}