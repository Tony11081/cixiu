import Redis from 'ioredis';
import Queue from 'bull';
import { JobData, ProcessingStage, ProjectEvent } from './types';
import { Logger } from './logger';

const logger = Logger.child({ module: 'QueueManager' });

export class QueueManager {
  private redis: Redis;
  private queues: Map<ProcessingStage, Queue.Queue> = new Map();
  private eventQueue: Queue.Queue;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      retryDelayOnFailover: 100,
      enableOfflineQueue: false,
    });

    // 为每个处理阶段创建队列
    this.initializeQueues();
    
    // 事件队列
    this.eventQueue = new Queue('events', {
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    });
  }

  private initializeQueues() {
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

    for (const stage of stages) {
      const queue = new Queue(stage, {
        redis: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: 100,
          removeOnFail: 50,
        },
      });

      this.queues.set(stage, queue);
      logger.info(`Initialized queue for stage: ${stage}`);
    }
  }

  async addJob(stage: ProcessingStage, jobData: JobData, priority: number = 0): Promise<string> {
    const queue = this.queues.get(stage);
    if (!queue) {
      throw new Error(`Queue not found for stage: ${stage}`);
    }

    // 幂等性检查
    const idempotencyKey = this.generateIdempotencyKey(jobData);
    const existingJob = await this.checkExistingJob(stage, idempotencyKey);
    
    if (existingJob) {
      logger.info(`Job already exists: ${existingJob.id}`);
      return existingJob.id.toString();
    }

    const job = await queue.add(jobData, {
      priority,
      jobId: idempotencyKey,
      delay: jobData.retryCount > 0 ? this.calculateDelay(jobData.retryCount) : 0,
    });

    logger.info(`Added job ${job.id} to ${stage} queue`);
    return job.id.toString();
  }

  async publishEvent(event: ProjectEvent): Promise<void> {
    await this.eventQueue.add('project-event', event, {
      removeOnComplete: 1000,
      removeOnFail: 100,
    });
    
    logger.debug(`Published event: ${event.type} for project ${event.projectUuid}`);
  }

  async getJobStatus(stage: ProcessingStage, jobId: string) {
    const queue = this.queues.get(stage);
    if (!queue) {
      throw new Error(`Queue not found for stage: ${stage}`);
    }

    const job = await queue.getJob(jobId);
    return job ? {
      id: job.id,
      data: job.data,
      progress: job.progress(),
      state: await job.getState(),
      createdAt: new Date(job.timestamp),
      processedOn: job.processedOn ? new Date(job.processedOn) : null,
      failedReason: job.failedReason,
    } : null;
  }

  async getQueueStats(stage: ProcessingStage) {
    const queue = this.queues.get(stage);
    if (!queue) {
      throw new Error(`Queue not found for stage: ${stage}`);
    }

    const [waiting, active, completed, failed, delayed] = await Promise.all([
      queue.getWaiting(),
      queue.getActive(), 
      queue.getCompleted(),
      queue.getFailed(),
      queue.getDelayed(),
    ]);

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      delayed: delayed.length,
    };
  }

  private generateIdempotencyKey(jobData: JobData): string {
    const crypto = require('crypto');
    const input = `${jobData.projectUuid}-${jobData.stage}-${JSON.stringify(jobData.inputData)}`;
    return crypto.createHash('sha256').update(input).digest('hex').substring(0, 16);
  }

  private async checkExistingJob(stage: ProcessingStage, jobId: string) {
    const queue = this.queues.get(stage);
    if (!queue) return null;

    try {
      const job = await queue.getJob(jobId);
      if (job && ['waiting', 'active', 'delayed'].includes(await job.getState())) {
        return job;
      }
    } catch (error) {
      // Job不存在或已过期
    }
    
    return null;
  }

  private calculateDelay(retryCount: number): number {
    // 指数退避: 2^retry * 1000ms
    return Math.min(Math.pow(2, retryCount) * 1000, 30000);
  }

  async close(): Promise<void> {
    await Promise.all([
      ...Array.from(this.queues.values()).map(q => q.close()),
      this.eventQueue.close(),
      this.redis.quit(),
    ]);
  }
}