import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/errors';
import { logger } from '../config/logger';
import { env } from '../config/env';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  logger.error(`[${req.method}] ${req.originalUrl} - Error: ${err.message}`, {
    stack: err.stack,
    body: req.body,
    params: req.params,
    query: req.query
  });

  // Handle Custom Application Errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { errors: err.details } : {})
    });
    return;
  }

  // Handle Zod Schema Validation Errors
  if (err instanceof ZodError) {
    const formatted = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));
    res.status(422).json({
      success: false,
      message: 'Validation failed on request parameters or body',
      errors: formatted
    });
    return;
  }

  // Handle Prisma Database Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
      res.status(409).json({
        success: false,
        message: `A duplicate record already exists for ${target}`,
        code: err.code
      });
      return;
    }
    // Record not found
    if (err.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'The requested record could not be found in the database',
        code: err.code
      });
      return;
    }
    // Foreign key violation
    if (err.code === 'P2003') {
      res.status(400).json({
        success: false,
        message: 'Database referential integrity constraint failed',
        code: err.code
      });
      return;
    }
  }

  // Generic Internal Server Error
  const statusCode = 500;
  const message = env.NODE_ENV === 'production' 
    ? 'Internal Server Error' 
    : err.message || 'An unexpected error occurred';

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV !== 'production' && { stack: err.stack })
  });
}

