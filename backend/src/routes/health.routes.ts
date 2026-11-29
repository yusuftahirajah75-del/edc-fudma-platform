import { Router, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';

export const healthRouter = Router();

healthRouter.get('/', async (req: Request, res: Response) => {
  try {
    // Check DB connection
    const startTime = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Date.now() - startTime;

    sendSuccess(
      res,
      {
        status: 'UP',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        institution: 'Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma',
        slogan: 'OUR SKILLS, YOUR SOLUTIONS.',
        environment: process.env.NODE_ENV || 'development',
        database: {
          status: 'CONNECTED',
          latencyMs: dbLatencyMs
        }
      },
      'EDC FUDMA API Health Check OK'
    );
  } catch (error: any) {
    sendError(res, 'Database health check failed', 503, {
      status: 'DEGRADED',
      database: 'UNREACHABLE',
      error: error.message
    });
  }
});

