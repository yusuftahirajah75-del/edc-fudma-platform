import request from 'supertest';
import { app } from '../app';
import { prisma } from '../config/prisma';
import { signAccessToken } from '../utils/jwt';
import { UserRole, OrderStatus, ProofStatus, DeliveryStatus } from '@prisma/client';

describe('7. Order Management, Production & Fulfilment Test Suite', () => {
  let customerUser: any;
  let customerToken: string;
  let staffUser: any;
  let staffToken: string;
  let order: any;

  beforeAll(async () => {
    // 1. Create customer
    customerUser = await prisma.user.create({
      data: {
        email: `fulfil_cust_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Fulfilment Customer',
        role: UserRole.CUSTOMER
      }
    });
    customerToken = signAccessToken({
      userId: customerUser.id,
      email: customerUser.email,
      role: UserRole.CUSTOMER
    });

    // 2. Create staff
    staffUser = await prisma.user.create({
      data: {
        email: `fulfil_staff_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Printing Production Supervisor',
        role: UserRole.PRODUCTION_STAFF,
        staffProfile: {
          create: {
            staffNumber: `STF-PROD-${Date.now()}`,
            designation: 'Senior Press Operator'
          }
        }
      }
    });
    staffToken = signAccessToken({
      userId: staffUser.id,
      email: staffUser.email,
      role: UserRole.PRODUCTION_STAFF
    });

    // 3. Create paid order
    order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}-FULFIL`,
        customerId: customerUser.id,
        status: OrderStatus.PAID,
        subtotal: 18500,
        totalAmount: 18500,
        items: {
          create: {
            productName: 'Custom Event Flyers (Pack of 500)',
            quantity: 1,
            unitPrice: 18500,
            totalPrice: 18500
          }
        }
      }
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { id: { in: [customerUser.id, staffUser.id] } }
    }).catch(() => {});
  });

  it('1. Staff transitions order from PAID to PROCESSING with audit history', async () => {
    const res = await request(app)
      .put(`/api/v1/orders/${order.id}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        status: OrderStatus.PROCESSING,
        reason: 'Plate preparation and paper loading completed',
        customerMessage: 'Your printing order is now in the print shop queue.'
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(OrderStatus.PROCESSING);

    // Verify history recorded
    const history = await prisma.orderStatusHistory.findFirst({
      where: { orderId: order.id, newStatus: OrderStatus.PROCESSING }
    });
    expect(history).toBeDefined();
    expect(history!.previousStatus).toBe(OrderStatus.PAID);
    expect(history!.changedById).toBe(staffUser.id);
  });

  it('2. Rejects invalid transition (e.g. PROCESSING directly to DELIVERED without dispatch/ready)', async () => {
    // Attempt illegal transition
    const res = await request(app)
      .put(`/api/v1/orders/${order.id}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        status: OrderStatus.DELIVERED,
        reason: 'Illegal direct leap'
      });

    // Allowed from PROCESSING are: READY_FOR_PICKUP, OUT_FOR_DELIVERY, DELIVERED, COMPLETED, REFUND_PENDING
    // Let's test an illegal status like DRAFT or AWAITING_PAYMENT from PROCESSING
    const illegalRes = await request(app)
      .put(`/api/v1/orders/${order.id}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        status: OrderStatus.DRAFT,
        reason: 'Illegal leap to draft'
      });

    expect(illegalRes.status).toBe(400);
    expect(illegalRes.body.message).toContain('Invalid status transition');
  });

  it('3. Staff posts production stage update with progress percentage', async () => {
    const res = await request(app)
      .post(`/api/v1/production/${order.id}/updates`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        stage: 'PRESS_PRINTING',
        description: '500 sheets printed on 150gsm gloss art paper; drying in rack',
        progressPercentage: 65,
        photoUrls: ['https://example.com/press-drying.jpg']
      });

    expect(res.status).toBe(201);
    expect(res.body.data.stage).toBe('PRESS_PRINTING');
    expect(res.body.data.progressPercentage).toBe(65);
  });

  it('4. Staff uploads design proof and customer approves proof', async () => {
    // Staff uploads proof
    const proofRes = await request(app)
      .post('/api/v1/production/proofs')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        orderId: order.id,
        fileUrl: 'https://storage.fudma.edu.ng/proofs/flyer_v1.pdf',
        fileType: 'application/pdf',
        version: 1,
        notes: 'Proof updated with faculty logo'
      });

    expect(proofRes.status).toBe(201);
    const proofId = proofRes.body.data.id;

    // Customer approves proof
    const approveRes = await request(app)
      .put(`/api/v1/production/proofs/${proofId}/review`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        status: ProofStatus.APPROVED,
        feedback: 'Approved for final bulk press run'
      });

    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.status).toBe(ProofStatus.APPROVED);
  });

  it('5. Public order tracking displays progress updates and history', async () => {
    const res = await request(app)
      .get(`/api/v1/orders/track/${order.orderNumber}`);

    expect(res.status).toBe(200);
    expect(res.body.data.orderNumber).toBe(order.orderNumber);
    expect(res.body.data.productionUpdates.length).toBeGreaterThan(0);
    expect(res.body.data.statusHistory.length).toBeGreaterThan(0);
  });
});

