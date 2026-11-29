import request from 'supertest';
import { app } from '../app';
import { prisma } from '../config/prisma';
import { signAccessToken } from '../utils/jwt';
import { UserRole } from '@prisma/client';

describe('2. RBAC & Business Units Isolation Test Suite', () => {
  let customerUser: any;
  let customerToken: string;
  let adminUser: any;
  let adminToken: string;
  let tailoringManagerUser: any;
  let tailoringManagerToken: string;
  let tailoringUnitId: string;
  let bakeryUnitId: string;

  beforeAll(async () => {
    // 1. Fetch Tailoring and Bakery Units
    const tailoring = await prisma.unit.findUnique({ where: { code: 'TAILORING' } });
    const bakery = await prisma.unit.findUnique({ where: { code: 'BAKERY' } });
    tailoringUnitId = tailoring!.id;
    bakeryUnitId = bakery!.id;

    // 2. Provision Customer in DB
    customerUser = await prisma.user.create({
      data: {
        email: `rbac_cust_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'RBAC Customer',
        role: UserRole.CUSTOMER
      }
    });
    customerToken = signAccessToken({
      userId: customerUser.id,
      email: customerUser.email,
      role: UserRole.CUSTOMER
    });

    // 3. Provision Admin in DB
    adminUser = await prisma.user.create({
      data: {
        email: `rbac_admin_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'RBAC Super Admin',
        role: UserRole.SUPER_ADMIN
      }
    });
    adminToken = signAccessToken({
      userId: adminUser.id,
      email: adminUser.email,
      role: UserRole.SUPER_ADMIN
    });

    // 4. Provision Tailoring Unit Manager in DB
    tailoringManagerUser = await prisma.user.create({
      data: {
        email: `rbac_tailor_mgr_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'RBAC Tailoring Manager',
        role: UserRole.UNIT_MANAGER,
        staffProfile: {
          create: {
            staffNumber: `STF-RBAC-${Date.now()}`,
            designation: 'Tailoring Unit Head',
            unitAssignments: {
              create: {
                unitId: tailoringUnitId,
                unitRole: 'MANAGER'
              }
            }
          }
        }
      }
    });
    tailoringManagerToken = signAccessToken({
      userId: tailoringManagerUser.id,
      email: tailoringManagerUser.email,
      role: UserRole.UNIT_MANAGER,
      assignedUnitIds: [tailoringUnitId]
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        id: { in: [customerUser.id, adminUser.id, tailoringManagerUser.id] }
      }
    }).catch(() => {});
  });

  it('should retrieve all seven official EDC business units publicly', async () => {
    const res = await request(app).get('/api/v1/units');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(7);

    const unitCodes = res.body.data.map((u: any) => u.code);
    expect(unitCodes).toContain('TAILORING');
    expect(unitCodes).toContain('BAKERY');
    expect(unitCodes).toContain('HAIR_MAKING');
    expect(unitCodes).toContain('PRINTING');
    expect(unitCodes).toContain('PASSPORT');
    expect(unitCodes).toContain('SHOE_BAG');
    expect(unitCodes).toContain('BEDDING');
  });

  it('should allow public access to a specific unit storefront by slug', async () => {
    const res = await request(app).get('/api/v1/units/tailoring-unit');
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Tailoring Unit');
    expect(res.body.data.categories).toBeDefined();
  });

  it('should block CUSTOMER from accessing Admin endpoints with 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should enforce Unit Isolation: Tailoring manager cannot update Bakery unit', async () => {
    const res = await request(app)
      .put(`/api/v1/units/${bakeryUnitId}`)
      .set('Authorization', `Bearer ${tailoringManagerToken}`)
      .send({
        description: 'Unauthorized description update attempt on Bakery unit'
      });

    // Expect 403 Unit isolation violation
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Unit isolation violation');
  });
});
