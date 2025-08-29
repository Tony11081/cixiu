import pino from 'pino';

export const Logger = pino({
  name: 'stitchflow-worker',
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    time: () => ({ time: new Date().toISOString() }),
  },
  transport: process.env.NODE_ENV === 'development' ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: true,
      ignore: 'pid,hostname',
    }
  } : undefined,
});