import request from 'supertest';
import { app } from '../app';
import { prisma } from '../config/prisma';
import { signAccessToken } from '../utils/jwt';
import { UserRole, TicketPriority, TicketStatus } from '@prisma/client';

describe('8. Analytics Engine & Customer Support Test Suite', () => {
  let customerUser: any;
  let customerToken: string;
  let adminUser: any;
  let adminToken: string;
  let ticketId: string;

  beforeAll(async () => {
    // 1. Create customer
    customerUser = await prisma.user.create({
      data: {
        email: `support_cust_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Support Inquirer',
        role: UserRole.CUSTOMER
      }
    });
    customerToken = signAccessToken({
      userId: customerUser.id,
      email: customerUser.email,
      role: UserRole.CUSTOMER
    });

    // 2. Create admin in DB
    adminUser = await prisma.user.create({
      data: {
        email: `admin_analytics_${Date.now()}@fudma.edu.ng`,
        passwordHash: 'hashed',
        fullName: 'Analytics Super Admin',
        role: UserRole.SUPER_ADMIN
      }
    });
    adminToken = signAccessToken({
      userId: adminUser.id,
      email: adminUser.email,
      role: UserRole.SUPER_ADMIN
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        id: { in: [customerUser.id, adminUser.id] }
      }
    }).catch(() => {});
  });

  it('should retrieve real database-backed operational and financial analytics', async () => {
    const res = await request(app)
      .get('/api/v1/analytics/overview')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.revenue).toBeDefined();
    expect(typeof res.body.data.revenue.verifiedTotalNGN).toBe('number');
    expect(res.body.data.orders).toBeDefined();
    expect(res.body.data.unitBreakdown.length).toBe(7);
  });

  it('should retrieve verified revenue broken down across the 7 business units', async () => {
    const res = await request(app)
      .get('/api/v1/analytics/revenue-by-unit')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(7);
    expect(res.body.data.every((u: any) => typeof u.verifiedRevenueNGN === 'number')).toBe(true);
  });

  it('should allow customer to create a support ticket with initial inquiry', async () => {
    const res = await request(app)
      .post('/api/v1/support/tickets')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        subject: 'Inquiry regarding Lab Coat bulk sizing',
        category: 'PRODUCT_INQUIRY',
        priority: TicketPriority.HIGH,
        message: 'Do you offer custom XL sizes for Department of Biochemistry bulk cohort?'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.ticketNumber).toMatch(/^TKT-2026-/);
    expect(res.body.data.status).toBe(TicketStatus.OPEN);
    expect(res.body.data.messages.length).toBe(1);
    ticketId = res.body.data.id;
  });

  it('should allow staff to reply to customer ticket and advance status to IN_PROGRESS', async () => {
    const res = await request(app)
      .post(`/api/v1/support/tickets/${ticketId}/messages`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        message: 'Hello, yes! The Tailoring Unit provides custom batch measurement for faculties. You can submit a custom order or schedule an appointment.'
      });

    expect(res.status).toBe(201);
    expect(res.body.data.isStaffReply).toBe(true);

    // Verify ticket status advanced to IN_PROGRESS
    const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
    expect(ticket!.status).toBe(TicketStatus.IN_PROGRESS);
  });

  it('should allow staff to mark ticket as RESOLVED', async () => {
    const res = await request(app)
      .put(`/api/v1/support/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: TicketStatus.RESOLVED
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe(TicketStatus.RESOLVED);
  });
});
