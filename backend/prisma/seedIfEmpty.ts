import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const prisma = new PrismaClient();

async function run() {
  const unitCount = await prisma.unit.count();
  if (unitCount === 0) {
    console.log('🌱 Empty production database detected — seeding 7 official EDC FUDMA units, products, images & default accounts...');
    execSync('npx tsx prisma/seed.ts', { stdio: 'inherit' });
  } else {
    console.log(`✅ Database already initialized (${unitCount} business units present). Skipping auto-seed.`);
  }
}

run()
  .catch((err) => {
    console.error('⚠️ Auto-seed check warning:', err.message);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

