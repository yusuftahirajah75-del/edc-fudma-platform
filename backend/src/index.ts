import { app } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { prisma } from './config/prisma';

const PORT = env.PORT;

const server = app.listen(PORT, '0.0.0.0', () => {
  logger.info('================================================================');
  logger.info('🚀 EDC FUDMA BACKEND ENGINE SUCCESSFULLY STARTED');
  logger.info(`🏛️  Institution: Entrepreneurship Development Centre (EDC)`);
  logger.info(`🎓 University: Federal University Dutsin-Ma (FUDMA)`);
  logger.info(`✨ Official Slogan: "OUR SKILLS, YOUR SOLUTIONS."`);
  logger.info(`📡 Server Listening on Port: ${PORT}`);
  logger.info(`🌐 Environment: ${env.NODE_ENV}`);
  logger.info(`🔗 Base API URL: http://localhost:${PORT}${env.API_PREFIX}`);
  logger.info(`❤️  Health Check: http://localhost:${PORT}${env.API_PREFIX}/health`);
  logger.info('================================================================');
});

// Graceful Shutdown
const shutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Gracefully shutting down EDC FUDMA server...`);
  server.close(async () => {
    logger.info('HTTP server closed.');
    await prisma.$disconnect();
    logger.info('PostgreSQL Prisma connection terminated.');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Forcefully terminating process due to shutdown timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

