import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { v4 as uuidv4 } from 'uuid';
import { env } from './config/env';
import { logger } from './config/logger';
import { apiRouter } from './routes';
import { errorHandler } from './middleware/errorHandler';
import { generalLimiter } from './middleware/rateLimiter';
import { NotFoundError } from './utils/errors';

export const app = express();

// Trust first proxy (required on Render Cloud for secure cookies and accurate client IP rate-limiting)
app.set('trust proxy', 1);

// Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// CORS Configuration supporting comma-separated origins & Render domains
const configuredOrigins = [
  ...env.FRONTEND_URL.split(',').map((o) => o.trim()),
  ...env.CORS_ORIGIN.split(',').map((o) => o.trim()),
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
  'https://edc.fudma.edu.ng'
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (server-to-server webhooks, health checks, curl, mobile apps)
      if (!origin) {
        return callback(null, true);
      }
      if (
        configuredOrigins.includes(origin) ||
        origin.endsWith('.onrender.com') ||
        env.NODE_ENV !== 'production'
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by EDC FUDMA CORS policy`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'x-paystack-signature', 'X-Request-Id']
  })
);

// Cookie Parser
app.use(cookieParser(env.COOKIE_SECRET));

// Body Parsing with raw body preservation for Webhooks
app.use(
  express.json({
    limit: '15mb',
    verify: (req: any, res, buf) => {
      req.rawBody = buf.toString();
    }
  })
);
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Request ID & Logging Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const requestId = (req.headers['x-request-id'] as string) || uuidv4();
  res.setHeader('X-Request-Id', requestId);
  (req as any).requestId = requestId;
  next();
});

const morganFormat = env.NODE_ENV === 'production' ? 'combined' : 'dev';
app.use(
  morgan(morganFormat, {
    stream: {
      write: (message: string) => logger.info(message.trim())
    }
  })
);

// Apply General Rate Limiter to API routes
app.use(env.API_PREFIX, generalLimiter);

// Mount API v1
app.use(env.API_PREFIX, apiRouter);

// Root Welcome Endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'EDC FUDMA Commerce & Business Operations API',
    institution: 'Entrepreneurship Development Centre, Federal University Dutsin-Ma',
    slogan: 'OUR SKILLS, YOUR SOLUTIONS.',
    version: '1.0.0',
    documentation: `${env.API_PREFIX}/health`,
    apiPrefix: env.API_PREFIX
  });
});

// 404 Route Handler
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new NotFoundError(`Resource not found at endpoint [${req.method}] ${req.originalUrl}`));
});

// Centralized Error Handler
app.use(errorHandler);

