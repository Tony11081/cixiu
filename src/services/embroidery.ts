import { 
  insertEmbroideryProject, 
  findEmbroideryProjectByUuid,
  updateEmbroideryProjectStatus,
  updateEmbroideryProjectResults,
  getUserEmbroideryProjects,
  deleteEmbroideryProject,
  insertProcessingLog,
  getProjectProcessingLogs,
  updateProcessingLog
} from "@/models/embroidery";
import { 
  EmbroideryProject, 
  ProcessingParameters, 
  AIAnalysisResult,
  ProcessingStatus,
  ProcessingStage
} from "@/types/embroidery";
import { getUuid } from "@/lib/hash";
import { newStorage } from "@/lib/storage";

export class EmbroideryService {
  
  /**
   * Create a new embroidery project
   */
  static async createProject(
    userUuid: string,
    projectName: string,
    originalImageFile: File,
    parameters: ProcessingParameters,
    fabricPreset?: string
  ) {
    try {
      const projectUuid = getUuid();
      const storage = newStorage();
      
      // Upload original image
      const imageKey = `embroidery/${projectUuid}/original_${originalImageFile.name}`;
      const imageBuffer = Buffer.from(await originalImageFile.arrayBuffer());
      
      const uploadResult = await storage.uploadFile({
        body: imageBuffer,
        key: imageKey,
        contentType: originalImageFile.type,
        disposition: "inline",
      });

      // Create project record
      const projectData = {
        uuid: projectUuid,
        user_uuid: userUuid,
        project_name: projectName,
        original_image_url: uploadResult.url,
        original_filename: originalImageFile.name,
        original_file_size: originalImageFile.size,
        file_format: parameters.stitchTypes.includes("satin") ? "DST" : "PES", // Default format selection
        processing_status: "pending" as ProcessingStatus,
        processing_stage: "init" as ProcessingStage,
        processing_progress: 0,
        parameters: JSON.stringify(parameters),
        fabric_preset: fabricPreset,
        created_at: new Date(),
        updated_at: new Date(),
      };

      const project = await insertEmbroideryProject(projectData);
      
      if (!project) {
        throw new Error("Failed to create project");
      }

      // Log project creation
      await insertProcessingLog({
        project_uuid: projectUuid,
        stage: "init",
        status: "completed",
        message: "Project created successfully",
        started_at: new Date(),
        completed_at: new Date(),
      });

      return project;
    } catch (error) {
      console.error("Error creating embroidery project:", error);
      throw error;
    }
  }

  /**
   * Start processing a project
   */
  static async startProcessing(projectUuid: string) {
    try {
      const project = await findEmbroideryProjectByUuid(projectUuid);
      if (!project) {
        throw new Error("Project not found");
      }

      // Update project status
      await updateEmbroideryProjectStatus(
        projectUuid,
        "processing",
        "analyzing",
        10
      );

      // Log processing start
      await insertProcessingLog({
        project_uuid: projectUuid,
        stage: "analyzing",
        status: "started",
        message: "Starting image analysis",
        started_at: new Date(),
      });

      return { success: true, message: "Processing started" };
    } catch (error) {
      console.error("Error starting processing:", error);
      await this.handleProcessingError(projectUuid, "Failed to start processing", error);
      throw error;
    }
  }

  /**
   * Update project with AI analysis results
   */
  static async updateWithAnalysis(
    projectUuid: string, 
    analysis: AIAnalysisResult
  ) {
    try {
      await updateEmbroideryProjectResults(projectUuid, {
        ai_analysis: JSON.stringify(analysis),
      });

      await updateEmbroideryProjectStatus(
        projectUuid,
        "processing",
        "optimizing",
        40
      );

      await insertProcessingLog({
        project_uuid: projectUuid,
        stage: "analyzing",
        status: "completed",
        message: "AI analysis completed",
        processing_data: JSON.stringify(analysis),
        completed_at: new Date(),
      });

      return { success: true };
    } catch (error) {
      console.error("Error updating analysis:", error);
      await this.handleProcessingError(projectUuid, "Analysis failed", error);
      throw error;
    }
  }

  /**
   * Complete project processing with results
   */
  static async completeProcessing(
    projectUuid: string,
    results: {
      processedImageUrl: string;
      embroideryFileUrl: string;
      stitchCount: number;
      threadColors: number;
      designWidth: number;
      designHeight: number;
      qualityScore: number;
      processingTime: number;
    }
  ) {
    try {
      await updateEmbroideryProjectResults(projectUuid, {
        processed_image_url: results.processedImageUrl,
        embroidery_file_url: results.embroideryFileUrl,
        stitch_count: results.stitchCount,
        thread_colors: results.threadColors,
        design_width_mm: results.designWidth,
        design_height_mm: results.designHeight,
        quality_score: results.qualityScore,
        processing_time: results.processingTime,
      });

      await updateEmbroideryProjectStatus(
        projectUuid,
        "completed",
        "completed",
        100
      );

      await insertProcessingLog({
        project_uuid: projectUuid,
        stage: "generating",
        status: "completed",
        message: "Embroidery file generated successfully",
        processing_data: JSON.stringify({
          stitchCount: results.stitchCount,
          qualityScore: results.qualityScore,
          processingTime: results.processingTime,
        }),
        completed_at: new Date(),
      });

      return { success: true };
    } catch (error) {
      console.error("Error completing processing:", error);
      await this.handleProcessingError(projectUuid, "Failed to complete processing", error);
      throw error;
    }
  }

  /**
   * Handle processing errors
   */
  static async handleProcessingError(
    projectUuid: string,
    message: string,
    error: any
  ) {
    try {
      await updateEmbroideryProjectStatus(
        projectUuid,
        "failed",
        undefined,
        undefined,
        message
      );

      await insertProcessingLog({
        project_uuid: projectUuid,
        stage: "error",
        status: "failed",
        message: message,
        error_details: error instanceof Error ? error.message : String(error),
        completed_at: new Date(),
      });
    } catch (logError) {
      console.error("Error logging processing error:", logError);
    }
  }

  /**
   * Get user's projects with pagination
   */
  static async getUserProjects(
    userUuid: string,
    page: number = 1,
    limit: number = 20
  ) {
    try {
      const projects = await getUserEmbroideryProjects(userUuid, page, limit);
      
      // Parse JSON fields
      const parsedProjects = projects.map(project => ({
        ...project,
        parameters: project.parameters ? JSON.parse(project.parameters) : null,
        ai_analysis: project.ai_analysis ? JSON.parse(project.ai_analysis) : null,
      }));

      return parsedProjects;
    } catch (error) {
      console.error("Error getting user projects:", error);
      throw error;
    }
  }

  /**
   * Get project details with logs
   */
  static async getProjectDetails(projectUuid: string, userUuid: string) {
    try {
      const project = await findEmbroideryProjectByUuid(projectUuid);
      
      if (!project) {
        throw new Error("Project not found");
      }

      // Verify ownership
      if (project.user_uuid !== userUuid) {
        throw new Error("Access denied");
      }

      const logs = await getProjectProcessingLogs(projectUuid);

      return {
        ...project,
        parameters: project.parameters ? JSON.parse(project.parameters) : null,
        ai_analysis: project.ai_analysis ? JSON.parse(project.ai_analysis) : null,
        processing_logs: logs.map(log => ({
          ...log,
          processing_data: log.processing_data ? JSON.parse(log.processing_data) : null,
        })),
      };
    } catch (error) {
      console.error("Error getting project details:", error);
      throw error;
    }
  }

  /**
   * Delete project and associated files
   */
  static async deleteProject(projectUuid: string, userUuid: string) {
    try {
      const project = await findEmbroideryProjectByUuid(projectUuid);
      
      if (!project) {
        throw new Error("Project not found");
      }

      // Verify ownership
      if (project.user_uuid !== userUuid) {
        throw new Error("Access denied");
      }

      // TODO: Delete associated files from storage
      const storage = newStorage();
      
      if (project.original_image_url) {
        // Extract key from URL and delete
        // await storage.deleteFile(key);
      }
      
      if (project.processed_image_url) {
        // Delete processed image
      }
      
      if (project.embroidery_file_url) {
        // Delete embroidery file
      }

      // Delete project record
      const deleted = await deleteEmbroideryProject(projectUuid, userUuid);
      
      if (!deleted) {
        throw new Error("Failed to delete project");
      }

      return { success: true };
    } catch (error) {
      console.error("Error deleting project:", error);
      throw error;
    }
  }

  /**
   * Retry failed processing
   */
  static async retryProcessing(projectUuid: string, userUuid: string) {
    try {
      const project = await findEmbroideryProjectByUuid(projectUuid);
      
      if (!project) {
        throw new Error("Project not found");
      }

      // Verify ownership
      if (project.user_uuid !== userUuid) {
        throw new Error("Access denied");
      }

      if (project.processing_status !== "failed") {
        throw new Error("Project is not in failed state");
      }

      // Reset project status
      await updateEmbroideryProjectStatus(
        projectUuid,
        "pending",
        "init",
        0,
        undefined
      );

      await insertProcessingLog({
        project_uuid: projectUuid,
        stage: "retry",
        status: "started",
        message: "Processing retry initiated",
        started_at: new Date(),
      });

      return { success: true, message: "Processing retry initiated" };
    } catch (error) {
      console.error("Error retrying processing:", error);
      throw error;
    }
  }

  /**
   * Update embroidery project with final results
   */
  static async updateEmbroideryProjectResults(
    projectUuid: string,
    results: {
      embroidery_file_url: string;
      stitch_count: number;
      thread_colors: number;
      design_width_mm?: number;
      design_height_mm?: number;
      quality_score?: number;
      processing_time?: number;
    }
  ) {
    try {
      return await updateEmbroideryProjectResults(projectUuid, results);
    } catch (error) {
      console.error("Error updating project results:", error);
      throw error;
    }
  }

  /**
   * Update embroidery project status
   */
  static async updateEmbroideryProjectStatus(
    projectUuid: string,
    status: ProcessingStatus,
    stage: ProcessingStage,
    progress: number
  ) {
    try {
      return await updateEmbroideryProjectStatus(projectUuid, status, stage, progress);
    } catch (error) {
      console.error("Error updating project status:", error);
      throw error;
    }
  }
}