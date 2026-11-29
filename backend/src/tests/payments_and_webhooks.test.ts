import request from 'supertest';
import crypto from 'crypto';
import { app } from '../app';
import { prisma } from '../config/prisma';
import { signAccessToken } from '../utils/jwt';
import { env } from '../config/env';
import { UserRole, OrderStatus, PaymentStatus } from '@prisma/client';

describe('6. Payments & Paystack Webhook Integration Test Suite', () => {
  let customerUser: any;
  let customerToken: string;
  let financeUser: any;
  let financeToken: string;
  let order: any;
  let paymentReference: string;

  beforeAll(async () => {
    // 1. Create customer
    customerUser = await prisma.user.create({
      data: {
        email: `pay_cust_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Payment Tester',
        role: UserRole.CUSTOMER
      }
    });
    customerToken = signAccessToken({
      userId: customerUser.id,
      email: customerUser.email,
      role: UserRole.CUSTOMER
    });

    // 2. Create finance officer
    financeUser = await prisma.user.create({
      data: {
        email: `finance_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Finance Officer Usman',
        role: UserRole.FINANCE_OFFICER
      }
    });
    financeToken = signAccessToken({
      userId: financeUser.id,
      email: financeUser.email,
      role: UserRole.FINANCE_OFFICER
    });

    // 3. Create test order
    order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}-TEST`,
        customerId: customerUser.id,
        status: OrderStatus.AWAITING_PAYMENT,
        subtotal: 5000,
        deliveryFee: 500,
        totalAmount: 5500,
        items: {
          create: {
            productName: 'Laboratory Coat Test',
            quantity: 1,
            unitPrice: 5000,
            totalPrice: 5000
          }
        }
      }
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { id: { in: [customerUser.id, financeUser.id] } }
    }).catch(() => {});
  });

  it('should initialize a payment and return Paystack checkout structure', async () => {
    const res = await request(app)
      .post('/api/v1/payments/initialize')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderId: order.id,
        paymentMethod: 'PAYSTACK'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.paymentReference).toBeDefined();
    expect(res.body.data.authorizationUrl).toBeDefined();
    expect(res.body.data.amount).toBe(5500.00);
    paymentReference = res.body.data.paymentReference;
  });

  it('should verify payment on the backend, update order to PAID, and issue digital receipt', async () => {
    const res = await request(app)
      .post(`/api/v1/payments/verify/${paymentReference}`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.receipt).toBeDefined();
    expect(res.body.data.receipt.orderNumber).toBe(order.orderNumber);

    // Verify database state
    const updatedOrder = await prisma.order.findUnique({ where: { id: order.id } });
    expect(updatedOrder!.status).toBe(OrderStatus.PAID);
  });

  it('should process Paystack webhook event with valid HMAC-SHA512 signature', async () => {
    // Create new order for webhook test
    const webhookOrder = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}-WHK`,
        customerId: customerUser.id,
        status: OrderStatus.AWAITING_PAYMENT,
        subtotal: 10000,
        totalAmount: 10000
      }
    });

    const whReference = `PAY-WHK-${Date.now()}`;
    await prisma.payment.create({
      data: {
        orderId: webhookOrder.id,
        paymentReference: whReference,
        amount: 10000,
        status: PaymentStatus.PENDING
      }
    });

    const eventPayload = {
      event: 'charge.success',
      data: {
        id: 99887711,
        reference: whReference,
        amount: 1000000,
        channel: 'card',
        paid_at: new Date().toISOString()
      }
    };

    const rawBody = JSON.stringify(eventPayload);
    const signature = crypto
      .createHmac('sha512', env.PAYSTACK_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    // 1. Send first webhook event
    const res = await request(app)
      .post('/api/v1/webhooks/paystack')
      .set('x-paystack-signature', signature)
      .set('Content-Type', 'application/json')
      .send(eventPayload);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('processed');

    // Verify order was marked PAID
    const verifiedOrder = await prisma.order.findUnique({ where: { id: webhookOrder.id } });
    expect(verifiedOrder!.status).toBe(OrderStatus.PAID);

    // 2. Send duplicate webhook event (Test Idempotency)
    const duplicateRes = await request(app)
      .post('/api/v1/webhooks/paystack')
      .set('x-paystack-signature', signature)
      .set('Content-Type', 'application/json')
      .send(eventPayload);

    expect(duplicateRes.status).toBe(200);
    expect(duplicateRes.body.data.status).toBe('ignored');
    expect(duplicateRes.body.data.reason).toBe('idempotent_duplicate');
  });

  it('should support manual bank transfer submission and finance verification', async () => {
    const transferOrder = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}-BANK`,
        customerId: customerUser.id,
        status: OrderStatus.AWAITING_PAYMENT,
        subtotal: 15000,
        totalAmount: 15000
      }
    });

    // Customer submits bank transfer proof
    const submitRes = await request(app)
      .post('/api/v1/payments/bank-transfer')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderId: transferOrder.id,
        bankTransferProofUrl: 'https://storage.fudma.edu.ng/receipts/bank_slip_001.pdf',
        bankTransferNotes: 'Paid via Stanbic IBTC Mobile App to EDC FUDMA Account. Session ID: 000998877'
      });

    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.status).toBe('PENDING');
    const paymentId = submitRes.body.data.id;

    // Finance officer verifies bank transfer
    const verifyRes = await request(app)
      .put('/api/v1/payments/bank-transfer/verify')
      .set('Authorization', `Bearer ${financeToken}`)
      .send({
        paymentId,
        status: 'APPROVE',
        notes: 'Confirmed in EDC Central Collection Account'
      });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.status).toBe('SUCCESSFUL');

    const confirmedOrder = await prisma.order.findUnique({ where: { id: transferOrder.id } });
    expect(confirmedOrder!.status).toBe(OrderStatus.PAID);
  });
});

