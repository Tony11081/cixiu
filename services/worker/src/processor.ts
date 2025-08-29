import { QueueManager } from './queue-manager';
import { StateMachine } from './state-machine';
import { JobData, ProcessingStage, ProcessingResult } from './types';
import Redis from 'ioredis';
import axios from 'axios';
import { db } from './database';
import { processingLogs, embroideryProjects } from './schema';
import { eq } from 'drizzle-orm';

export class JobProcessor {
  private queueManager: QueueManager;
  private stateMachine: StateMachine;
  private redis: Redis;
  private pyProcessorUrl: string;

  constructor() {
    this.queueManager = new QueueManager();
    this.stateMachine = new StateMachine(this.queueManager);
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    });
    this.pyProcessorUrl = process.env.PY_PROCESSOR_URL || 'http://localhost:8001';
  }

  async start() {
    console.log('Starting StitchFlow Worker Service...');
    
    // Start processing each stage
    const stages: ProcessingStage[] = [
      'initialization',
      'image_analysis', 
      'expert_consultation',
      'image_processing',
      'stitch_generation',
      'format_conversion',
      'finalization',
      'completion'
    ];

    // Start workers for each stage
    stages.forEach(stage => {
      this.processStage(stage);
    });

    console.log('StitchFlow Worker Service started successfully');
  }

  private async processStage(stage: ProcessingStage) {
    while (true) {
      try {
        // Get job from queue
        const jobData = await this.queueManager.getJob(stage);
        
        if (!jobData) {
          // No jobs available, wait before checking again
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }

        console.log(`Processing job for stage: ${stage}`, { 
          projectUuid: jobData.projectUuid 
        });

        // Process the job
        const result = await this.processJob(stage, jobData);

        if (result.success) {
          // Move to next stage
          const nextStage = this.stateMachine.getNextStage(stage);
          
          if (nextStage) {
            // Add to next stage queue
            await this.queueManager.addJob(nextStage, {
              ...jobData,
              stage: nextStage,
              inputData: result.data
            });
          } else {
            // Final completion
            await this.completeProject(jobData.projectUuid, result.data);
          }

          // Log success
          await this.logProcessingStep(jobData.projectUuid, stage, 'completed', result);

        } else {
          // Handle failure
          await this.handleJobFailure(stage, jobData, result.error);
        }

      } catch (error) {
        console.error(`Error processing stage ${stage}:`, error);
        await new Promise(resolve => setTimeout(resolve, 5000)); // Wait before retrying
      }
    }
  }

  private async processJob(stage: ProcessingStage, jobData: JobData): Promise<ProcessingResult> {
    try {
      switch (stage) {
        case 'initialization':
          return await this.processInitialization(jobData);
        case 'image_analysis':
          return await this.processImageAnalysis(jobData);
        case 'expert_consultation':
          return await this.processExpertConsultation(jobData);
        case 'image_processing':
          return await this.processImageProcessing(jobData);
        case 'stitch_generation':
          return await this.processStitchGeneration(jobData);
        case 'format_conversion':
          return await this.processFormatConversion(jobData);
        case 'finalization':
          return await this.processFinalization(jobData);
        case 'completion':
          return await this.processCompletion(jobData);
        default:
          throw new Error(`Unknown stage: ${stage}`);
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async processInitialization(jobData: JobData): Promise<ProcessingResult> {
    // Initialize project record
    await db().update(embroideryProjects)
      .set({ 
        status: 'processing',
        currentStage: 'initialization',
        processingStartedAt: new Date()
      })
      .where(eq(embroideryProjects.uuid, jobData.projectUuid));

    // Validate input data
    const { imageUrl, settings } = jobData.inputData;
    
    if (!imageUrl) {
      throw new Error('Image URL is required');
    }

    // Prepare data for next stage
    return {
      success: true,
      data: {
        imageUrl,
        settings: settings || {},
        projectUuid: jobData.projectUuid,
        timestamp: new Date().toISOString()
      }
    };
  }

  private async processImageAnalysis(jobData: JobData): Promise<ProcessingResult> {
    // Call Python processor for image analysis
    const response = await axios.post(`${this.pyProcessorUrl}/api/v1/analyze-image`, {
      image_url: jobData.inputData.imageUrl,
      fabric_preset: jobData.inputData.settings?.fabricPreset || 'cotton',
      constraints: jobData.inputData.settings?.constraints || {}
    });

    const analysisResult = response.data;

    // Update project with analysis results
    await db().update(embroideryProjects)
      .set({ 
        currentStage: 'image_analysis',
        analysisResults: analysisResult
      })
      .where(eq(embroideryProjects.uuid, jobData.projectUuid));

    return {
      success: true,
      data: {
        ...jobData.inputData,
        analysisResults: analysisResult
      }
    };
  }

  private async processExpertConsultation(jobData: JobData): Promise<ProcessingResult> {
    // Call AI expert consultation
    // This would integrate with Claude/OpenAI for expert recommendations
    
    const expertRecommendations = {
      stitchTypes: ['fill', 'satin', 'outline'],
      colorOptimization: true,
      fabricOptimizations: {
        densityAdjustment: 1.2,
        pullCompensation: 0.05
      },
      qualityPrediction: 8.5
    };

    return {
      success: true,
      data: {
        ...jobData.inputData,
        expertRecommendations
      }
    };
  }

  private async processImageProcessing(jobData: JobData): Promise<ProcessingResult> {
    // Call Python processor for image processing
    const response = await axios.post(`${this.pyProcessorUrl}/api/v1/process-image`, {
      image_url: jobData.inputData.imageUrl,
      parameters: jobData.inputData.settings?.processingParams || {},
      output_size: jobData.inputData.settings?.outputSize || [100, 100],
      color_count: jobData.inputData.settings?.colorCount || 8,
      remove_background: jobData.inputData.settings?.removeBackground || false
    });

    const processingResult = response.data;

    return {
      success: true,
      data: {
        ...jobData.inputData,
        processingResult
      }
    };
  }

  private async processStitchGeneration(jobData: JobData): Promise<ProcessingResult> {
    // Call Python processor for stitch generation
    const response = await axios.post(`${this.pyProcessorUrl}/api/v1/generate-stitches`, {
      regions: jobData.inputData.processingResult?.regions || [],
      parameters: {
        stitch_length: 3.0,
        fill_angle: 45,
        fill_pattern: 'linear',
        density: 4.0,
        ...jobData.inputData.settings?.stitchParams
      },
      fabric_preset: jobData.inputData.settings?.fabricPreset || 'cotton'
    });

    const stitchResult = response.data;

    return {
      success: true,
      data: {
        ...jobData.inputData,
        stitchResult
      }
    };
  }

  private async processFormatConversion(jobData: JobData): Promise<ProcessingResult> {
    // Convert to requested formats
    const targetFormats = jobData.inputData.settings?.outputFormats || ['DST'];
    const conversions: any = {};

    for (const format of targetFormats) {
      try {
        const response = await axios.post(`${this.pyProcessorUrl}/api/v1/convert-format`, {
          stitch_ir: jobData.inputData.stitchResult?.stitch_ir,
          target_format: format,
          filename: `${jobData.projectUuid}_design`
        });

        conversions[format] = response.data;
      } catch (error) {
        console.error(`Error converting to ${format}:`, error);
      }
    }

    return {
      success: true,
      data: {
        ...jobData.inputData,
        conversions
      }
    };
  }

  private async processFinalization(jobData: JobData): Promise<ProcessingResult> {
    // Store final files and update project
    const finalResults = {
      stitchCount: jobData.inputData.stitchResult?.generation_stats?.total_stitches || 0,
      estimatedTime: jobData.inputData.stitchResult?.generation_stats?.estimated_time_minutes || 0,
      qualityScore: jobData.inputData.expertRecommendations?.qualityPrediction || 0,
      fileFormats: Object.keys(jobData.inputData.conversions || {}),
      processingTime: Date.now() - new Date(jobData.inputData.timestamp).getTime()
    };

    await db().update(embroideryProjects)
      .set({ 
        currentStage: 'finalization',
        finalResults
      })
      .where(eq(embroideryProjects.uuid, jobData.projectUuid));

    return {
      success: true,
      data: {
        ...jobData.inputData,
        finalResults
      }
    };
  }

  private async processCompletion(jobData: JobData): Promise<ProcessingResult> {
    // Mark project as completed
    await db().update(embroideryProjects)
      .set({ 
        status: 'completed',
        currentStage: 'completion',
        processingCompletedAt: new Date(),
        results: jobData.inputData.finalResults
      })
      .where(eq(embroideryProjects.uuid, jobData.projectUuid));

    // Publish completion event
    await this.redis.publish('project_completed', JSON.stringify({
      projectUuid: jobData.projectUuid,
      results: jobData.inputData.finalResults,
      timestamp: new Date().toISOString()
    }));

    return {
      success: true,
      data: jobData.inputData
    };
  }

  private async completeProject(projectUuid: string, finalData: any) {
    await db().update(embroideryProjects)
      .set({ 
        status: 'completed',
        processingCompletedAt: new Date(),
        results: finalData.finalResults
      })
      .where(eq(embroideryProjects.uuid, projectUuid));

    console.log(`Project completed: ${projectUuid}`);
  }

  private async handleJobFailure(stage: ProcessingStage, jobData: JobData, error: string) {
    console.error(`Job failed at stage ${stage}:`, error);

    // Log failure
    await this.logProcessingStep(jobData.projectUuid, stage, 'failed', { 
      success: false, 
      error 
    });

    // Update project status
    await db().update(embroideryProjects)
      .set({ 
        status: 'failed',
        currentStage: stage,
        errorMessage: error,
        processingCompletedAt: new Date()
      })
      .where(eq(embroideryProjects.uuid, jobData.projectUuid));

    // Publish failure event
    await this.redis.publish('project_failed', JSON.stringify({
      projectUuid: jobData.projectUuid,
      stage,
      error,
      timestamp: new Date().toISOString()
    }));
  }

  private async logProcessingStep(
    projectUuid: string, 
    stage: ProcessingStage, 
    status: string, 
    result: ProcessingResult
  ) {
    try {
      await db().insert(processingLogs).values({
        projectUuid,
        stage,
        status,
        processingTime: result.processingTime || 0,
        memoryUsage: process.memoryUsage().heapUsed,
        details: result.data || result.error || null,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error logging processing step:', error);
    }
  }
}