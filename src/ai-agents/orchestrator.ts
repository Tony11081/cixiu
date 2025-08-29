import { ImageProcessor } from "@/core/image-processor";
import { StitchGenerator } from "@/core/stitch-generator";
import { FormatConverter } from "@/core/format-converter";
import { ImageAnalyzer } from "./image-analyzer";
import { EmbroideryExpert } from "./embroidery-expert";
import { EmbroideryService } from "@/services/embroidery";
import { newStorage } from "@/lib/storage";
import { 
  ProcessingParameters, 
  AIAnalysisResult, 
  GeneratedDesign,
  EmbroideryFileFormat,
  FabricPreset,
  ProcessingStage as ProcessingStageType
} from "@/types/embroidery";

export interface ProcessingStage {
  name: string;
  status: "pending" | "running" | "completed" | "failed";
  progress: number;
  startTime?: Date;
  endTime?: Date;
  error?: string;
  data?: any;
}

export interface ProcessingContext {
  projectUuid: string;
  imageBuffer: Buffer;
  imageUrl: string;
  parameters: ProcessingParameters;
  fabricPreset?: FabricPreset;
  targetFormat: EmbroideryFileFormat;
  stages: ProcessingStage[];
}

export class ProcessingOrchestrator {
  
  /**
   * Execute complete embroidery conversion pipeline
   */
  static async processEmbroideryProject(
    projectUuid: string,
    imageBuffer: Buffer,
    imageUrl: string,
    parameters: ProcessingParameters,
    targetFormat: EmbroideryFileFormat = "DST",
    fabricPreset?: FabricPreset
  ): Promise<void> {
    const context: ProcessingContext = {
      projectUuid,
      imageBuffer,
      imageUrl,
      parameters,
      fabricPreset,
      targetFormat,
      stages: this.initializeStages(),
    };

    try {
      await this.executeStage(context, "initialization", () => this.initializeProcessing(context));
      await this.executeStage(context, "image_analysis", () => this.analyzeImage(context));
      await this.executeStage(context, "expert_consultation", () => this.consultExpert(context));
      await this.executeStage(context, "image_processing", () => this.processImage(context));
      await this.executeStage(context, "stitch_generation", () => this.generateStitches(context));
      await this.executeStage(context, "format_conversion", () => this.convertFormat(context));
      await this.executeStage(context, "finalization", () => this.finalizeProcessing(context));
      await this.executeStage(context, "completion", () => this.completeProcessing(context));

    } catch (error) {
      console.error("Processing pipeline failed:", error);
      await EmbroideryService.handleProcessingError(
        projectUuid,
        `Processing failed at stage: ${this.getCurrentStage(context)?.name}`,
        error
      );
      throw error;
    }
  }

  /**
   * Initialize processing stages
   */
  private static initializeStages(): ProcessingStage[] {
    return [
      { name: "initialization", status: "pending", progress: 0 },
      { name: "image_analysis", status: "pending", progress: 0 },
      { name: "expert_consultation", status: "pending", progress: 0 },
      { name: "image_processing", status: "pending", progress: 0 },
      { name: "stitch_generation", status: "pending", progress: 0 },
      { name: "format_conversion", status: "pending", progress: 0 },
      { name: "finalization", status: "pending", progress: 0 },
      { name: "completion", status: "pending", progress: 0 },
    ];
  }

  /**
   * Execute a processing stage with error handling
   */
  private static async executeStage(
    context: ProcessingContext,
    stageName: string,
    stageFunction: () => Promise<any>
  ): Promise<void> {
    const stage = context.stages.find(s => s.name === stageName);
    if (!stage) {
      throw new Error(`Stage ${stageName} not found`);
    }

    try {
      stage.status = "running";
      stage.startTime = new Date();
      
      // Update project status
      await EmbroideryService.updateWithAnalysis(context.projectUuid, {
        complexity: 0,
        recommendedColors: context.parameters.colorCount,
        recommendedSize: { width: context.parameters.maxWidth, height: context.parameters.maxHeight },
        recommendedStitchTypes: context.parameters.stitchTypes,
        qualityPrediction: 75,
        risks: [],
        optimizations: [],
        fabricCompatibility: {},
      });

      const result = await stageFunction();
      
      stage.status = "completed";
      stage.endTime = new Date();
      stage.progress = 100;
      stage.data = result;

      // Update overall progress
      const completedStages = context.stages.filter(s => s.status === "completed").length;
      const totalStages = context.stages.length;
      const overallProgress = Math.round((completedStages / totalStages) * 100);
      
      await this.updateProjectProgress(context, overallProgress, stageName);

    } catch (error) {
      stage.status = "failed";
      stage.endTime = new Date();
      stage.error = error instanceof Error ? error.message : String(error);
      throw error;
    }
  }

  /**
   * Stage 1: Initialize processing
   */
  private static async initializeProcessing(context: ProcessingContext): Promise<void> {
    console.log(`Starting processing for project ${context.projectUuid}`);
    
    // Validate parameters
    if (context.parameters.colorCount < 2 || context.parameters.colorCount > 12) {
      throw new Error("Invalid color count. Must be between 2 and 12.");
    }
    
    if (context.parameters.maxWidth > 360 || context.parameters.maxHeight > 200) {
      throw new Error("Design size exceeds maximum limits (360x200mm).");
    }

    // Log initialization
    await EmbroideryService.startProcessing(context.projectUuid);
  }

  /**
   * Stage 2: Analyze image with AI
   */
  private static async analyzeImage(context: ProcessingContext): Promise<AIAnalysisResult> {
    console.log("Analyzing image with AI...");
    
    // Process image to get basic analysis data
    const processedImage = await ImageProcessor.processImage(
      context.imageBuffer,
      context.parameters
    );

    // Analyze with AI
    const analysis = await ImageAnalyzer.analyzeImage({
      imageUrl: context.imageUrl,
      originalParameters: context.parameters,
      processedImageData: processedImage,
    });

    // Store analysis results
    await EmbroideryService.updateWithAnalysis(context.projectUuid, analysis);
    
    return analysis;
  }

  /**
   * Stage 3: Consult embroidery expert
   */
  private static async consultExpert(context: ProcessingContext): Promise<void> {
    console.log("Consulting embroidery expert...");
    
    const analysisStage = context.stages.find(s => s.name === "image_analysis");
    if (!analysisStage?.data) {
      throw new Error("Image analysis data not available");
    }

    const analysis: AIAnalysisResult = analysisStage.data;
    
    // Get expert optimization
    const optimization = await EmbroideryExpert.optimizeParameters({
      originalParams: context.parameters,
      aiAnalysis: analysis,
      fabricPreset: context.fabricPreset,
    });

    // Update parameters with expert recommendations
    context.parameters = optimization.optimizedParameters;
    
    console.log("Expert recommendations applied:", optimization.modifications.length);
  }

  /**
   * Stage 4: Process image
   */
  private static async processImage(context: ProcessingContext): Promise<void> {
    console.log("Processing image...");
    
    // Remove background if requested
    let processedBuffer = context.imageBuffer;
    if (context.parameters.removeBackground) {
      processedBuffer = await ImageProcessor.removeBackground(processedBuffer);
    }

    // Quantize colors
    const quantizeResult = await ImageProcessor.quantizeColors(
      processedBuffer,
      context.parameters.colorCount
    );
    processedBuffer = quantizeResult.imageBuffer;

    // Resize to target dimensions
    const resizeResult = await ImageProcessor.resizeImage(
      processedBuffer,
      context.parameters.maxWidth,
      context.parameters.maxHeight
    );
    processedBuffer = resizeResult.imageBuffer;

    // Upload processed image
    const storage = newStorage();
    const processedKey = `embroidery/${context.projectUuid}/processed.png`;
    
    const uploadResult = await storage.uploadFile({
      body: processedBuffer,
      key: processedKey,
      contentType: "image/png",
      disposition: "inline",
    });

    // Update project with processed image URL
    await EmbroideryService.updateWithAnalysis(context.projectUuid, {
      complexity: 50, // Will be updated with actual analysis
      recommendedColors: context.parameters.colorCount,
      recommendedSize: { width: resizeResult.width, height: resizeResult.height },
      recommendedStitchTypes: context.parameters.stitchTypes,
      qualityPrediction: 80,
      risks: [],
      optimizations: [],
      fabricCompatibility: {},
    });

    console.log("Image processing completed");
  }

  /**
   * Stage 5: Generate stitches
   */
  private static async generateStitches(context: ProcessingContext): Promise<GeneratedDesign> {
    console.log("Generating stitches...");
    
    // Process image to get regions
    const processedImage = await ImageProcessor.processImage(
      context.imageBuffer,
      context.parameters
    );

    // Generate stitch design
    const design = await StitchGenerator.generateDesign(
      processedImage.regions,
      context.parameters,
      context.fabricPreset?.parameters ? JSON.parse(context.fabricPreset.parameters) : undefined
    );

    // Optimize stitch paths
    design.paths = StitchGenerator.optimizePaths(design.paths);

    console.log(`Generated design with ${design.statistics.totalStitches} stitches`);
    return design;
  }

  /**
   * Stage 6: Convert to embroidery format
   */
  private static async convertFormat(context: ProcessingContext): Promise<void> {
    console.log(`Converting to ${context.targetFormat} format...`);
    
    const stitchStage = context.stages.find(s => s.name === "stitch_generation");
    if (!stitchStage?.data) {
      throw new Error("Stitch generation data not available");
    }

    const design: GeneratedDesign = stitchStage.data;
    
    // Convert to target format
    const conversionResult = await FormatConverter.convertToFormat(
      design,
      context.targetFormat,
      `embroidery_${context.projectUuid}`
    );

    // Upload embroidery file
    const storage = newStorage();
    const embroideryKey = `embroidery/${context.projectUuid}/${conversionResult.filename}`;
    
    const uploadResult = await storage.uploadFile({
      body: conversionResult.buffer,
      key: embroideryKey,
      contentType: "application/octet-stream",
      disposition: "attachment",
    });

    // Store file info for completion stage
    stitchStage.data.fileUrl = uploadResult.url;
    stitchStage.data.filename = conversionResult.filename;

    console.log(`Format conversion completed: ${conversionResult.filename}`);
  }

  /**
   * Stage 7: Finalize processing
   */
  private static async finalizeProcessing(context: ProcessingContext): Promise<void> {
    console.log("Finalizing processing...");
    
    const stitchStage = context.stages.find(s => s.name === "stitch_generation");
    const design: GeneratedDesign = stitchStage?.data;
    
    if (!design) {
      throw new Error("Design data not available");
    }

    // Calculate final statistics
    const processingTime = Math.round(
      (Date.now() - context.stages[0].startTime!.getTime()) / 1000
    );

    // Calculate quality score based on various factors
    const qualityScore = this.calculateQualityScore(design, context.parameters);

    // Update project with final results
    await EmbroideryService.updateEmbroideryProjectResults(context.projectUuid, {
      embroidery_file_url: (design as any).fileUrl,
      stitch_count: design.statistics.totalStitches,
      thread_colors: design.colorMapping.length,
      design_width_mm: design.bounds.width,
      design_height_mm: design.bounds.height,
      quality_score: qualityScore,
      processing_time: processingTime,
    });

    console.log("Processing finalization completed");
  }

  /**
   * Stage 8: Complete processing
   */
  private static async completeProcessing(context: ProcessingContext): Promise<void> {
    console.log("Completing processing...");
    
    const stitchStage = context.stages.find(s => s.name === "stitch_generation");
    const design = stitchStage?.data;
    
    if (!design) {
      throw new Error("Design data not available");
    }

    // Complete the project
    await EmbroideryService.completeProcessing(context.projectUuid, {
      processedImageUrl: "", // Would be set from image processing stage
      embroideryFileUrl: design.fileUrl,
      stitchCount: design.statistics.totalStitches,
      threadColors: design.colorMapping.length,
      designWidth: design.bounds.width,
      designHeight: design.bounds.height,
      qualityScore: this.calculateQualityScore(design, context.parameters),
      processingTime: Math.round(
        (Date.now() - context.stages[0].startTime!.getTime()) / 1000
      ),
    });

    console.log(`Processing completed for project ${context.projectUuid}`);
  }

  /**
   * Update project progress
   */
  private static async updateProjectProgress(
    context: ProcessingContext,
    progress: number,
    currentStage: string
  ): Promise<void> {
    const stageMap: Record<string, string> = {
      initialization: "init",
      image_analysis: "analyzing",
      expert_consultation: "analyzing", 
      image_processing: "optimizing",
      stitch_generation: "generating",
      format_conversion: "generating",
      finalization: "generating",
      completion: "completed",
    };

    await EmbroideryService.updateEmbroideryProjectStatus(
      context.projectUuid,
      progress === 100 ? "completed" : "processing",
      (stageMap[currentStage] || "init") as ProcessingStageType,
      progress
    );
  }

  /**
   * Calculate quality score based on design characteristics
   */
  private static calculateQualityScore(
    design: GeneratedDesign,
    parameters: ProcessingParameters
  ): number {
    let score = 100;
    
    // Penalize excessive stitch count
    if (design.statistics.totalStitches > 15000) {
      score -= (design.statistics.totalStitches - 15000) / 1000;
    }
    
    // Penalize too many color changes
    if (design.statistics.colorChanges > 8) {
      score -= (design.statistics.colorChanges - 8) * 5;
    }
    
    // Reward good stitch density
    if (parameters.stitchDensity >= 0.4 && parameters.stitchDensity <= 0.8) {
      score += 5;
    }
    
    // Reward proper underlay usage
    if (parameters.underlayEnabled && design.statistics.totalStitches > 5000) {
      score += 10;
    }
    
    // Size efficiency bonus
    const efficiency = design.statistics.totalStitches / (design.bounds.width * design.bounds.height);
    if (efficiency < 0.5) {
      score += 5;
    }
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /**
   * Get current processing stage
   */
  private static getCurrentStage(context: ProcessingContext): ProcessingStage | undefined {
    return context.stages.find(s => s.status === "running") || 
           context.stages.find(s => s.status === "failed");
  }

  /**
   * Get processing status summary
   */
  static getProcessingStatus(context: ProcessingContext): {
    overallProgress: number;
    currentStage: string;
    completedStages: number;
    totalStages: number;
    estimatedTimeRemaining: number;
  } {
    const completedStages = context.stages.filter(s => s.status === "completed").length;
    const totalStages = context.stages.length;
    const overallProgress = Math.round((completedStages / totalStages) * 100);
    
    const currentStage = this.getCurrentStage(context);
    const currentStageName = currentStage?.name || "completed";
    
    // Estimate time remaining based on average stage duration
    const completedWithTime = context.stages.filter(s => s.status === "completed" && s.startTime && s.endTime);
    const avgStageTime = completedWithTime.length > 0 
      ? completedWithTime.reduce((sum, stage) => 
          sum + (stage.endTime!.getTime() - stage.startTime!.getTime()), 0
        ) / completedWithTime.length 
      : 30000; // Default 30 seconds per stage
    
    const remainingStages = totalStages - completedStages;
    const estimatedTimeRemaining = Math.round((remainingStages * avgStageTime) / 1000);
    
    return {
      overallProgress,
      currentStage: currentStageName,
      completedStages,
      totalStages,
      estimatedTimeRemaining,
    };
  }
}