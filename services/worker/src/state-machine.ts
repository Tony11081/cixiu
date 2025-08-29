import { ProcessingStage, JobData, StageResult, ProjectEvent } from './types';
import { QueueManager } from './queue-manager';
import { Logger } from './logger';

const logger = Logger.child({ module: 'StateMachine' });

interface StageConfig {
  dependencies: ProcessingStage[];
  canRetry: boolean;
  timeout: number; // seconds
  parallelizable: boolean;
}

export class StateMachine {
  private queueManager: QueueManager;
  private stageConfigs: Map<ProcessingStage, StageConfig> = new Map();

  constructor(queueManager: QueueManager) {
    this.queueManager = queueManager;
    this.initializeStageConfigs();
  }

  private initializeStageConfigs() {
    const configs: Record<ProcessingStage, StageConfig> = {
      initialization: {
        dependencies: [],
        canRetry: true,
        timeout: 30,
        parallelizable: false,
      },
      image_analysis: {
        dependencies: ['initialization'],
        canRetry: true,
        timeout: 120,
        parallelizable: false,
      },
      expert_consultation: {
        dependencies: ['image_analysis'],
        canRetry: true,
        timeout: 60,
        parallelizable: false,
      },
      image_processing: {
        dependencies: ['expert_consultation'],
        canRetry: true,
        timeout: 300,
        parallelizable: true,
      },
      stitch_generation: {
        dependencies: ['image_processing'],
        canRetry: true,
        timeout: 600,
        parallelizable: true,
      },
      format_conversion: {
        dependencies: ['stitch_generation'],
        canRetry: true,
        timeout: 120,
        parallelizable: false,
      },
      finalization: {
        dependencies: ['format_conversion'],
        canRetry: false,
        timeout: 60,
        parallelizable: false,
      },
      completion: {
        dependencies: ['finalization'],
        canRetry: false,
        timeout: 30,
        parallelizable: false,
      },
    };

    for (const [stage, config] of Object.entries(configs)) {
      this.stageConfigs.set(stage as ProcessingStage, config);
    }
  }

  async startProject(projectUuid: string, initialData: any): Promise<void> {
    logger.info(`Starting project workflow: ${projectUuid}`);
    
    await this.publishEvent({
      type: 'StageStarted',
      projectUuid,
      stage: 'initialization',
      payload: { initialData },
      timestamp: new Date(),
    });

    // 启动初始阶段
    await this.queueManager.addJob('initialization', {
      projectUuid,
      stage: 'initialization',
      inputData: initialData,
      retryCount: 0,
      createdAt: new Date(),
    });
  }

  async onStageCompleted(
    projectUuid: string,
    completedStage: ProcessingStage,
    result: StageResult
  ): Promise<void> {
    logger.info(`Stage completed: ${completedStage} for project ${projectUuid}`);
    
    await this.publishEvent({
      type: 'StageCompleted',
      projectUuid,
      stage: completedStage,
      payload: { result },
      timestamp: new Date(),
    });

    // 检查并启动下一个可执行的阶段
    const nextStages = this.getNextStages(completedStage);
    
    for (const nextStage of nextStages) {
      const canStart = await this.checkDependencies(projectUuid, nextStage);
      
      if (canStart) {
        await this.startStage(projectUuid, nextStage, result.data);
      }
    }
  }

  async onStageFailed(
    projectUuid: string,
    failedStage: ProcessingStage,
    error: string,
    jobData: JobData
  ): Promise<void> {
    logger.error(`Stage failed: ${failedStage} for project ${projectUuid}`, { error });
    
    const config = this.stageConfigs.get(failedStage);
    
    // 检查是否可以重试
    if (config?.canRetry && jobData.retryCount < 3) {
      await this.scheduleRetry(projectUuid, failedStage, jobData, error);
    } else {
      await this.handleFinalFailure(projectUuid, failedStage, error);
    }
  }

  private async startStage(
    projectUuid: string,
    stage: ProcessingStage,
    inputData: any
  ): Promise<void> {
    logger.info(`Starting stage: ${stage} for project ${projectUuid}`);
    
    await this.publishEvent({
      type: 'StageStarted',
      projectUuid,
      stage,
      payload: { inputData },
      timestamp: new Date(),
    });

    await this.queueManager.addJob(stage, {
      projectUuid,
      stage,
      inputData,
      retryCount: 0,
      createdAt: new Date(),
    });
  }

  private getNextStages(completedStage: ProcessingStage): ProcessingStage[] {
    const allStages: ProcessingStage[] = [
      'initialization',
      'image_analysis', 
      'expert_consultation',
      'image_processing',
      'stitch_generation',
      'format_conversion',
      'finalization',
      'completion'
    ];

    return allStages.filter(stage => {
      const config = this.stageConfigs.get(stage);
      return config?.dependencies.includes(completedStage);
    });
  }

  private async checkDependencies(
    projectUuid: string,
    stage: ProcessingStage
  ): Promise<boolean> {
    const config = this.stageConfigs.get(stage);
    if (!config) return false;

    // 这里应该查询数据库检查依赖阶段的完成状态
    // 简化实现，假设依赖检查通过
    return true;
  }

  private async scheduleRetry(
    projectUuid: string,
    stage: ProcessingStage,
    jobData: JobData,
    error: string
  ): Promise<void> {
    const retryJobData = {
      ...jobData,
      retryCount: jobData.retryCount + 1,
    };

    await this.publishEvent({
      type: 'RetryScheduled',
      projectUuid,
      stage,
      payload: { 
        error, 
        retryCount: retryJobData.retryCount,
        nextAttemptAt: new Date(Date.now() + this.calculateDelay(retryJobData.retryCount))
      },
      timestamp: new Date(),
    });

    await this.queueManager.addJob(stage, retryJobData);
  }

  private async handleFinalFailure(
    projectUuid: string,
    stage: ProcessingStage,
    error: string
  ): Promise<void> {
    logger.error(`Final failure for project ${projectUuid} at stage ${stage}`, { error });
    
    await this.publishEvent({
      type: 'StageFailed',
      projectUuid,
      stage,
      payload: { error, final: true },
      timestamp: new Date(),
    });
  }

  private async publishEvent(event: ProjectEvent): Promise<void> {
    await this.queueManager.publishEvent(event);
  }

  private calculateDelay(retryCount: number): number {
    return Math.min(Math.pow(2, retryCount) * 1000, 30000);
  }

  getStageConfig(stage: ProcessingStage): StageConfig | undefined {
    return this.stageConfigs.get(stage);
  }
}