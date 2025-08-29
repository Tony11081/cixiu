import { NextRequest } from "next/server";
import { respData, respErr } from "@/lib/resp";
import { getProjectStatistics } from "@/models/embroidery";
import Redis from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');
    const userUuid = searchParams.get('user'); // Optional user filter

    if (format === 'prometheus') {
      return handlePrometheusMetrics();
    }

    // Get project statistics
    const stats = await getProjectStatistics(userUuid || undefined);
    
    // Get queue metrics
    const queueMetrics = await getQueueMetrics();
    
    // Get system metrics
    const systemMetrics = await getSystemMetrics();

    return respData({
      timestamp: new Date().toISOString(),
      project_stats: stats,
      queue_metrics: queueMetrics,
      system_metrics: systemMetrics,
    });

  } catch (error) {
    console.error("Error getting metrics:", error);
    return respErr("Failed to get metrics");
  }
}

async function handlePrometheusMetrics() {
  const stats = await getProjectStatistics();
  const queueMetrics = await getQueueMetrics();
  
  const metrics = [
    // Project metrics
    `# HELP stitchflow_projects_total Total number of embroidery projects`,
    `# TYPE stitchflow_projects_total counter`,
    `stitchflow_projects_total ${stats.total}`,
    '',
    `# HELP stitchflow_projects_completed_total Number of completed projects`,
    `# TYPE stitchflow_projects_completed_total counter`, 
    `stitchflow_projects_completed_total ${stats.completed}`,
    '',
    `# HELP stitchflow_projects_failed_total Number of failed projects`,
    `# TYPE stitchflow_projects_failed_total counter`,
    `stitchflow_projects_failed_total ${stats.failed}`,
    '',
    `# HELP stitchflow_success_rate Project success rate percentage`,
    `# TYPE stitchflow_success_rate gauge`,
    `stitchflow_success_rate ${stats.successRate}`,
    '',
    `# HELP stitchflow_avg_processing_time_seconds Average processing time`,
    `# TYPE stitchflow_avg_processing_time_seconds gauge`,
    `stitchflow_avg_processing_time_seconds ${stats.avgProcessingTime}`,
    '',
    `# HELP stitchflow_avg_quality_score Average quality score`,
    `# TYPE stitchflow_avg_quality_score gauge`, 
    `stitchflow_avg_quality_score ${stats.avgQualityScore}`,
    '',
    // Queue metrics
    `# HELP stitchflow_queue_depth Number of jobs in queue by stage`,
    `# TYPE stitchflow_queue_depth gauge`,
  ];

  // Add queue depth metrics for each stage
  for (const [stage, counts] of Object.entries(queueMetrics)) {
    metrics.push(`stitchflow_queue_depth{stage="${stage}",state="waiting"} ${counts.waiting}`);
    metrics.push(`stitchflow_queue_depth{stage="${stage}",state="active"} ${counts.active}`);
    metrics.push(`stitchflow_queue_depth{stage="${stage}",state="failed"} ${counts.failed}`);
  }

  return new Response(metrics.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

async function getQueueMetrics() {
  const stages = [
    'initialization',
    'image_analysis', 
    'expert_consultation',
    'image_processing',
    'stitch_generation',
    'format_conversion',
    'finalization',
    'completion'
  ];

  const metrics: Record<string, any> = {};

  for (const stage of stages) {
    try {
      const waiting = await redis.llen(`processing:${stage}`);
      const active = await redis.llen(`processing:${stage}:active`) || 0;
      const failed = await redis.llen(`processing:${stage}:failed`) || 0;
      
      metrics[stage] = {
        waiting,
        active,
        failed,
        total: waiting + active + failed,
      };
    } catch (error) {
      metrics[stage] = {
        waiting: 0,
        active: 0,
        failed: 0,
        total: 0,
      };
    }
  }

  return metrics;
}

async function getSystemMetrics() {
  const memoryUsage = process.memoryUsage();
  const uptime = process.uptime();
  
  return {
    memory: {
      rss: memoryUsage.rss,
      heapUsed: memoryUsage.heapUsed,
      heapTotal: memoryUsage.heapTotal,
      external: memoryUsage.external,
    },
    uptime: uptime,
    node_version: process.version,
    platform: process.platform,
    cpu_usage: process.cpuUsage(),
  };
}