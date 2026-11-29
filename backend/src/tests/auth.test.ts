import request from 'supertest';
import { app } from '../app';
import { prisma } from '../config/prisma';

describe('1. Authentication & Identity Test Suite', () => {
  const testCustomer = {
    email: `test_customer_${Date.now()}@fudma.edu.ng`,
    password: 'SecurePassword123!',
    fullName: 'Ibrahim Dutsin-Ma',
    phoneNumber: '+2348012345678',
    customerType: 'STUDENT',
    matricOrRegNumber: 'FUDMA/2026/CS/001'
  };

  afterAll(async () => {
    // Cleanup created test customer
    await prisma.user.deleteMany({
      where: { email: { contains: 'test_customer_' } }
    });
  });

  it('should successfully register a new student customer and return HTTP-only cookies', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(testCustomer);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testCustomer.email.toLowerCase());
    expect(res.body.data.user.role).toBe('CUSTOMER');
    expect(res.body.data.accessToken).toBeDefined();

    // Verify cookies set
    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const cookieStr = Array.isArray(cookies) ? cookies.join(';') : String(cookies);
    expect(cookieStr).toContain('access_token');
  });

  it('should reject registration if email already exists with 409 Conflict', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(testCustomer);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('should reject registration with weak password (validation error)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: `weak_${Date.now()}@fudma.edu.ng`,
        password: 'weak',
        fullName: 'Weak User'
      });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('should authenticate existing user with correct credentials and issue tokens', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testCustomer.email,
        password: testCustomer.password
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
  });

  it('should reject login with wrong password with 401 Unauthorized', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testCustomer.email,
        password: 'WrongPassword999!'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should allow authenticated customer to access their profile via /auth/me', async () => {
    // First login to get token
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testCustomer.email,
        password: testCustomer.password
      });

    const token = loginRes.body.data.accessToken;

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.email).toBe(testCustomer.email.toLowerCase());
  });

  it('should reject access to /auth/me without token with 401 Unauthorized', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
