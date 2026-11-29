import request from 'supertest';
import { app } from '../app';
import { prisma } from '../config/prisma';
import { signAccessToken } from '../utils/jwt';
import { UserRole } from '@prisma/client';

describe('4. Cart & Checkout Engine Test Suite', () => {
  let customerUser: any;
  let customerToken: string;
  let pricedProduct: any;
  let quotationOnlyProduct: any;

  beforeAll(async () => {
    // 1. Create a persistent test customer
    customerUser = await prisma.user.create({
      data: {
        email: `cart_user_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Cart Test Student',
        role: UserRole.CUSTOMER,
        cart: { create: {} }
      }
    });

    customerToken = signAccessToken({
      userId: customerUser.id,
      email: customerUser.email,
      role: UserRole.CUSTOMER
    });

    // 2. Fetch standard priced and quotation products
    pricedProduct = await prisma.product.findUnique({
      where: { slug: 'fudma-special-sliced-bread' }
    });

    quotationOnlyProduct = await prisma.product.findUnique({
      where: { slug: 'custom-celebration-tier-cake' }
    });
  });

  afterAll(async () => {
    // Cleanup
    await prisma.user.delete({ where: { id: customerUser.id } }).catch(() => {});
  });

  it('should prevent adding quotation-only products to the shopping cart', async () => {
    const res = await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        productId: quotationOnlyProduct.id,
        quantity: 1
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('quotation-based only');
  });

  it('should add a standard priced product to the cart with server-side price calculation', async () => {
    const res = await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        productId: pricedProduct.id,
        quantity: 2
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.itemCount).toBe(2);
    // 2 x 1200 = 2400
    expect(res.body.data.subtotal).toBe(2400.00);
  });

  it('should retrieve persistent cart with server calculated totals', async () => {
    const res = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBe(1);
    expect(res.body.data.items[0].productName).toBe(pricedProduct.name);
    expect(res.body.data.subtotal).toBe(2400.00);
  });

  it('should reject checkout if delivery address is missing for delivery orders', async () => {
    const res = await request(app)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        fulfillmentType: 'CAMPUS_DELIVERY'
        // deliveryDetails missing
      });

    expect(res.status).toBe(400);
  });

  it('should execute checkout transaction, reserve stock, and generate order reference', async () => {
    const res = await request(app)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        fulfillmentType: 'CAMPUS_DELIVERY',
        deliveryDetails: {
          recipientName: 'Cart Test Student',
          recipientPhone: '+2348011223344',
          address: 'Hostel Block B, Room 14',
          campusLocation: 'Take-off Campus'
        },
        specialInstructions: 'Deliver by noon please'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.orderNumber).toMatch(/^ORD-2026-/);
    expect(res.body.data.status).toBe('AWAITING_PAYMENT');
    // 2400 + 500 delivery fee = 2900
    expect(Number(res.body.data.totalAmount)).toBe(2900.00);
    expect(res.body.data.delivery).toBeDefined();

    // Verify cart is cleared after checkout
    const cartRes = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(cartRes.body.data.itemCount).toBe(0);
  });
});

