import request from 'supertest';
import { app } from '../app';
import { prisma } from '../config/prisma';
import { signAccessToken } from '../utils/jwt';
import { UserRole } from '@prisma/client';

describe('5. Custom Orders & Quotations Lifecycle Test Suite', () => {
  let customerUser: any;
  let customerToken: string;
  let staffUser: any;
  let staffToken: string;
  let tailoringUnitId: string;
  let customRequestId: string;
  let quotationId: string;

  beforeAll(async () => {
    const tailoring = await prisma.unit.findUnique({ where: { code: 'TAILORING' } });
    tailoringUnitId = tailoring!.id;

    // Create test customer
    customerUser = await prisma.user.create({
      data: {
        email: `custom_cust_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Custom Sewing Client',
        role: UserRole.CUSTOMER
      }
    });
    customerToken = signAccessToken({
      userId: customerUser.id,
      email: customerUser.email,
      role: UserRole.CUSTOMER
    });

    // Create tailoring staff user
    staffUser = await prisma.user.create({
      data: {
        email: `tailor_staff_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Master Tailor Aliyu',
        role: UserRole.UNIT_MANAGER,
        staffProfile: {
          create: {
            staffNumber: `STF-${Date.now()}`,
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
    staffToken = signAccessToken({
      userId: staffUser.id,
      email: staffUser.email,
      role: UserRole.UNIT_MANAGER,
      assignedUnitIds: [tailoringUnitId]
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        id: { in: [customerUser.id, staffUser.id] }
      }
    }).catch(() => {});
  });

  it('1. Customer submits a bespoke Tailoring custom order request', async () => {
    const res = await request(app)
      .post('/api/v1/custom-requests')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        unitId: tailoringUnitId,
        requestType: 'TAILORING_CUSTOM',
        title: 'Faculty Convocation Regalia Set',
        description: 'Custom royal blue gown with faculty gold piping and embroidered crest',
        quantity: 1,
        specifications: {
          clothingType: 'Academic Gown',
          chestInches: 42,
          waistInches: 36,
          lengthInches: 56,
          fabricPreference: 'Premium Silk Twill',
          color: 'Royal Blue and Gold'
        },
        referenceImageUrls: ['https://example.com/ref-gown.jpg']
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.reference).toMatch(/^COR-2026-/);
    expect(res.body.data.status).toBe('PENDING_REVIEW');
    customRequestId = res.body.data.id;
  });

  it('2. Tailoring Staff reviews request and issues an official quotation', async () => {
    const res = await request(app)
      .post('/api/v1/quotations')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        customRequestId,
        customerId: customerUser.id,
        unitId: tailoringUnitId,
        items: [
          { description: 'Tailored Academic Gown Fabric & Cutting', quantity: 1, unitPrice: 20000 },
          { description: 'Gold Embroidered Velvet Faculty Hood', quantity: 1, unitPrice: 7500 },
          { description: 'Mortarboard Cap with Silk Tassel', quantity: 1, unitPrice: 4500 }
        ],
        deliveryFee: 1000,
        discountAmount: 1000,
        validDays: 14,
        customerNote: 'Fabric sourced from premier textile mill. Estimated completion: 5 working days.'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.quotationNumber).toMatch(/^QUO-2026-/);
    // (20000 + 7500 + 4500) = 32000 - 1000 + 1000 = 32000
    expect(Number(res.body.data.totalAmount)).toBe(32000.00);
    expect(res.body.data.status).toBe('SENT');
    quotationId = res.body.data.id;
  });

  it('3. Customer receives and accepts the quotation, which automatically spawns a confirmed Order', async () => {
    const res = await request(app)
      .post(`/api/v1/quotations/${quotationId}/accept`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.quotation.status).toBe('ACCEPTED');
    expect(res.body.data.order).toBeDefined();
    expect(res.body.data.order.orderNumber).toMatch(/^ORD-2026-/);
    expect(res.body.data.order.status).toBe('AWAITING_PAYMENT');
    expect(Number(res.body.data.order.totalAmount)).toBe(32000.00);
  });

  it('4. Attempting to accept an already-accepted quotation is rejected with 400 Bad Request', async () => {
    const res = await request(app)
      .post(`/api/v1/quotations/${quotationId}/accept`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(400);
  });
});

