import { PrismaClient } from '@prisma/client';
import { env } from './env';
import { logger } from './logger';

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

const prismaClientOptions = {
  log: env.NODE_ENV === 'development'
    ? [
        { emit: 'event' as const, level: 'error' as const },
        { emit: 'event' as const, level: 'warn' as const },
      ]
    : [
        { emit: 'event' as const, level: 'error' as const }
      ]
};

export const prisma = global.__prisma || new PrismaClient(prismaClientOptions);

if (env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

// Log unexpected connection errors
prisma.$connect()
  .then(() => {
    logger.info(' Connected to PostgreSQL database successfully via Prisma.');
  })
  .catch((err) => {
    logger.error('❌ Failed to connect to PostgreSQL database:', err);
  });

