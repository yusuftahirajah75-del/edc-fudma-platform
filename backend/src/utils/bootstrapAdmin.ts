import { PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from './hash';
import { env } from '../config/env';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function bootstrap() {
  console.log('===========================================================');
  console.log(' EDC FUDMA - FIRST ADMINISTRATOR SECURE BOOTSTRAP TOOL');
  console.log(' Institution: Entrepreneurship Development Centre (EDC)');
  console.log(' Slogan: "OUR SKILLS, YOUR SOLUTIONS."');
  console.log('===========================================================');

  // Verify that an admin does not already exist
  const existingSuperAdmin = await prisma.user.findFirst({
    where: { role: UserRole.SUPER_ADMIN }
  });

  if (existingSuperAdmin) {
    console.log(`⚠️ A SUPER_ADMIN already exists: ${existingSuperAdmin.email}`);
    console.log('For security reasons, bootstrap only provisions the initial root administrator.');
    process.exit(0);
  }

  const email = process.env.ADMIN_BOOTSTRAP_EMAIL || 'admin.edc@fudma.edu.ng';
  const fullName = process.env.ADMIN_BOOTSTRAP_NAME || 'EDC FUDMA Root Administrator';
  // Generate a cryptographically secure random password if none provided via secure environment
  const generatedPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD || `EdcAdmin@${crypto.randomBytes(6).toString('hex')}!`;

  const passwordHash = await hashPassword(generatedPassword);

  const admin = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
      phoneNumber: '+2348003323836',
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
      staffProfile: {
        create: {
          staffNumber: 'EDC/ADM/001',
          designation: 'Director of Entrepreneurship Centre',
          department: 'Executive Administration'
        }
      }
    }
  });

  console.log('🎉 Super Administrator successfully provisioned:');
  console.log(`- ID: ${admin.id}`);
  console.log(`- Full Name: ${admin.fullName}`);
  console.log(`- Email: ${admin.email}`);
  console.log(`- Temporary Password: ${generatedPassword}`);
  console.log('===========================================================');
  console.log('⚠️ IMPORTANT: Save these credentials immediately.');
  console.log('Force a password reset upon initial login.');
  console.log('===========================================================');
}

bootstrap()
  .catch((err) => {
    console.error('❌ Bootstrap error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

