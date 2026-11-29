import { PrismaClient, UserRole, CustomerType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

export async function seedDefaultAccounts() {
  console.log('👤 Seeding default EDC FUDMA Version 1.0 accounts...');
  console.log('Official slogan: "OUR SKILLS, YOUR SOLUTIONS."');

  const adminPasswordHash = await bcrypt.hash('AdminPassword123!', SALT_ROUNDS);
  const managerPasswordHash = await bcrypt.hash('ManagerPassword123!', SALT_ROUNDS);
  const studentPasswordHash = await bcrypt.hash('StudentPassword123!', SALT_ROUNDS);

  // 1. Super Administrator Account (Full Administrative Dashboard Access)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@fudma.edu.ng' },
    update: {
      passwordHash: adminPasswordHash,
      fullName: 'EDC Director Administrator',
      phoneNumber: '+234 803 695 2915',
      role: UserRole.SUPER_ADMIN,
      roleName: 'SUPER_ADMIN',
      isActive: true,
      isVerified: true
    },
    create: {
      email: 'admin@fudma.edu.ng',
      passwordHash: adminPasswordHash,
      fullName: 'EDC Director Administrator',
      phoneNumber: '+234 803 695 2915',
      role: UserRole.SUPER_ADMIN,
      roleName: 'SUPER_ADMIN',
      isActive: true,
      isVerified: true
    }
  });

  await prisma.staffProfile.upsert({
    where: { userId: adminUser.id },
    update: {
      staffNumber: 'FUDMA/EDC/DIR/001',
      designation: 'Director, EDC FUDMA',
      department: 'Entrepreneurship Development Centre',
      isSuspended: false
    },
    create: {
      userId: adminUser.id,
      staffNumber: 'FUDMA/EDC/DIR/001',
      designation: 'Director, EDC FUDMA',
      department: 'Entrepreneurship Development Centre',
      isSuspended: false
    }
  });
  console.log('✅ Super Admin account ready: admin@fudma.edu.ng');

  // Clean up legacy tailoring manager account if present
  const legacyManager = await prisma.user.findUnique({ where: { email: 'tailor.manager@fudma.edu.ng' } });
  if (legacyManager) {
    await prisma.staffUnitAssignment.deleteMany({ where: { staffProfile: { userId: legacyManager.id } } });
    await prisma.staffProfile.deleteMany({ where: { userId: legacyManager.id } });
    await prisma.user.delete({ where: { id: legacyManager.id } }).catch(() => {});
  }

  // 2. Unit Manager Account (Manages Unit Operations)
  const managerUser = await prisma.user.upsert({
    where: { email: 'manager@fudma.edu.ng' },
    update: {
      passwordHash: managerPasswordHash,
      fullName: 'Amina Yusuf (Unit Manager)',
      phoneNumber: '+234 800 000 0002',
      role: UserRole.UNIT_MANAGER,
      roleName: 'UNIT_MANAGER',
      isActive: true,
      isVerified: true
    },
    create: {
      email: 'manager@fudma.edu.ng',
      passwordHash: managerPasswordHash,
      fullName: 'Amina Yusuf (Unit Manager)',
      phoneNumber: '+234 800 000 0002',
      role: UserRole.UNIT_MANAGER,
      roleName: 'UNIT_MANAGER',
      isActive: true,
      isVerified: true
    }
  });

  const managerStaff = await prisma.staffProfile.upsert({
    where: { userId: managerUser.id },
    update: {
      staffNumber: 'FUDMA/EDC/MGR/001',
      designation: 'Operations & Unit Manager',
      department: 'EDC Enterprise Operations',
      isSuspended: false
    },
    create: {
      userId: managerUser.id,
      staffNumber: 'FUDMA/EDC/MGR/001',
      designation: 'Operations & Unit Manager',
      department: 'EDC Enterprise Operations',
      isSuspended: false
    }
  });

  // Assign manager to all 4 active units for seamless Version 1.0 management
  const activeUnits = await prisma.unit.findMany();
  for (const unit of activeUnits) {
    await prisma.staffUnitAssignment.upsert({
      where: {
        staffProfileId_unitId: {
          staffProfileId: managerStaff.id,
          unitId: unit.id
        }
      },
      update: {
        unitRole: 'UNIT_MANAGER',
        isPrimary: unit.code === 'BAKERY'
      },
      create: {
        staffProfileId: managerStaff.id,
        unitId: unit.id,
        unitRole: 'UNIT_MANAGER',
        isPrimary: unit.code === 'BAKERY'
      }
    });
  }
  console.log('✅ Unit Manager account ready: manager@fudma.edu.ng');

  // 3. Default Student Customer Account (Public Website & Customer Portal)
  const studentUser = await prisma.user.upsert({
    where: { email: 'student@fudma.edu.ng' },
    update: {
      passwordHash: studentPasswordHash,
      fullName: 'Fatima Bello',
      phoneNumber: '+234 704 043 3707',
      role: UserRole.CUSTOMER,
      roleName: 'CUSTOMER',
      isActive: true,
      isVerified: true
    },
    create: {
      email: 'student@fudma.edu.ng',
      passwordHash: studentPasswordHash,
      fullName: 'Fatima Bello',
      phoneNumber: '+234 704 043 3707',
      role: UserRole.CUSTOMER,
      roleName: 'CUSTOMER',
      isActive: true,
      isVerified: true
    }
  });

  await prisma.customerProfile.upsert({
    where: { userId: studentUser.id },
    update: {
      customerType: CustomerType.STUDENT,
      matricOrRegNumber: 'FUDMA/2026/SCI/042',
      department: 'Computer Science',
      faculty: 'Faculty of Science',
      address: 'Hostel B, Room 14, Take-Off Campus, FUDMA',
      city: 'Dutsin-Ma',
      state: 'Katsina'
    },
    create: {
      userId: studentUser.id,
      customerType: CustomerType.STUDENT,
      matricOrRegNumber: 'FUDMA/2026/SCI/042',
      department: 'Computer Science',
      faculty: 'Faculty of Science',
      address: 'Hostel B, Room 14, Take-Off Campus, FUDMA',
      city: 'Dutsin-Ma',
      state: 'Katsina'
    }
  });

  await prisma.cart.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: { userId: studentUser.id }
  });
  console.log('✅ Student Customer account ready: student@fudma.edu.ng');
}

if (require.main === module) {
  seedDefaultAccounts()
    .catch((e) => {
      console.error('❌ Error seeding default accounts:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
