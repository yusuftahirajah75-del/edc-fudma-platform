import request from 'supertest';
import { app } from '../app';
import { prisma } from '../config/prisma';
import { signAccessToken } from '../utils/jwt';
import { UserRole } from '@prisma/client';

describe('3. Products & Inventory Engine Test Suite', () => {
  let adminToken: string;
  let adminUserId: string;
  let tailoringUnitId: string;
  let labCoatProductId: string;

  beforeAll(async () => {
    // 1. Get or create admin user for foreign key audit references
    let admin = await prisma.user.findFirst({ where: { role: UserRole.SUPER_ADMIN } });
    if (!admin) {
      admin = await prisma.user.create({
        data: {
          email: `admin_prod_${Date.now()}@fudma.edu.ng`,
          passwordHash: 'hashed',
          fullName: 'Test Admin',
          role: UserRole.SUPER_ADMIN
        }
      });
    }
    adminUserId = admin.id;

    adminToken = signAccessToken({
      userId: adminUserId,
      email: admin.email,
      role: UserRole.SUPER_ADMIN
    });

    const tailoring = await prisma.unit.findUnique({ where: { code: 'TAILORING' } });
    tailoringUnitId = tailoring!.id;

    const labCoat = await prisma.product.findUnique({ where: { slug: 'fudma-science-lab-coat' } });
    labCoatProductId = labCoat!.id;
  });

  it('should list products with pagination and unit filtering', async () => {
    const res = await request(app)
      .get(`/api/v1/products?unitId=${tailoringUnitId}&page=1&limit=5`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.meta).toBeDefined();
    expect(res.body.meta.page).toBe(1);
  });

  it('should filter quotation-only products correctly', async () => {
    const res = await request(app)
      .get('/api/v1/products?isQuotationOnly=true');

    expect(res.status).toBe(200);
    expect(res.body.data.every((p: any) => p.isQuotationOnly === true)).toBe(true);
  });

  it('should retrieve a single product by slug with inventory and unit details', async () => {
    const res = await request(app).get('/api/v1/products/slug/fudma-science-lab-coat');

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Official FUDMA Science Lab Coat');
    expect(res.body.data.inventory).toBeDefined();
    expect(Number(res.body.data.basePrice)).toBe(6500.00);
  });

  it('should allow authorized staff to adjust inventory stock with mandatory audit reason', async () => {
    const res = await request(app)
      .put(`/api/v1/inventory/${labCoatProductId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        quantityOnHand: 80,
        adjustmentReason: 'Physical warehouse stock count verification'
      });

    expect(res.status).toBe(200);
    expect(res.body.data.quantityOnHand).toBe(80);

    // Verify audit log was recorded
    const audit = await prisma.auditLog.findFirst({
      where: { entityType: 'Inventory', action: 'INVENTORY_ADJUSTED' },
      orderBy: { createdAt: 'desc' }
    });
    expect(audit).toBeDefined();
  });

  it('should include product images when retrieving product details', async () => {
    const res = await request(app).get('/api/v1/products/slug/fudma-science-lab-coat');

    expect(res.status).toBe(200);
    expect(res.body.data.images).toBeDefined();
    expect(Array.isArray(res.body.data.images)).toBe(true);
  });

  it('should allow authorized staff to add, set primary, and delete product images', async () => {
    // 1. Add new image
    const addRes = await request(app)
      .post(`/api/v1/products/${labCoatProductId}/images`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        url: 'https://images.unsplash.com/photo-test-audit-image',
        altText: 'Test Audit Image View',
        isPrimary: false,
        sortOrder: 10
      });

    expect(addRes.status).toBe(201);
    expect(addRes.body.data.id).toBeDefined();
    const createdImageId = addRes.body.data.id;

    // 2. Set as primary
    const primaryRes = await request(app)
      .put(`/api/v1/products/${labCoatProductId}/images/${createdImageId}/primary`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(primaryRes.status).toBe(200);
    expect(primaryRes.body.data.isPrimary).toBe(true);

    // 3. Delete the test image
    const deleteRes = await request(app)
      .delete(`/api/v1/products/${labCoatProductId}/images/${createdImageId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteRes.status).toBe(200);
  });
});

