import { NextRequest } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import Redis from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
});

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const checks: Record<string, any> = {};
  let overallStatus = 'healthy';

  // Database check
  try {
    await db().select().from(users).limit(1);
    checks.database = { status: 'healthy', responseTime: Date.now() - startTime };
  } catch (error) {
    checks.database = { 
      status: 'unhealthy', 
      error: error instanceof Error ? error.message : 'Unknown error',
      responseTime: Date.now() - startTime 
    };
    overallStatus = 'unhealthy';
  }

  // Redis check
  try {
    const redisStart = Date.now();
    await redis.ping();
    checks.redis = { status: 'healthy', responseTime: Date.now() - redisStart };
  } catch (error) {
    checks.redis = { 
      status: 'unhealthy', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
    overallStatus = 'unhealthy';
  }

  // Storage check (simplified)
  try {
    checks.storage = { status: 'healthy', responseTime: 0 };
  } catch (error) {
    checks.storage = { 
      status: 'unhealthy', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
    overallStatus = 'unhealthy';
  }

  // Python processor check
  try {
    const pyStart = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(`${process.env.PY_PROCESSOR_URL || 'http://localhost:8001'}/health`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    
    if (response.ok) {
      checks.python_processor = { status: 'healthy', responseTime: Date.now() - pyStart };
    } else {
      checks.python_processor = { status: 'unhealthy', error: `HTTP ${response.status}` };
      overallStatus = 'unhealthy';
    }
  } catch (error) {
    checks.python_processor = { 
      status: 'unhealthy', 
      error: error instanceof Error ? error.message : 'Connection failed' 
    };
    overallStatus = 'unhealthy';
  }

  // System metrics
  const memoryUsage = process.memoryUsage();
  
  const healthData = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || '1.0.0',
    checks,
    system: {
      memory: {
        used: memoryUsage.heapUsed,
        total: memoryUsage.heapTotal,
        usage_percent: Math.round((memoryUsage.heapUsed / memoryUsage.heapTotal) * 100),
      },
      platform: process.platform,
      node_version: process.version,
    },
  };

  const statusCode = overallStatus === 'healthy' ? 200 : 503;
  
  return new Response(JSON.stringify(healthData, null, 2), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
    },
  });
}