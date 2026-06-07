// tests/auth.test.js
// Unit tests for Authentication endpoints
// Tests: Register, Login, Get Me

const request = require('supertest');
const app     = require('../server');
require('./setup');

// ── REGISTER ─────────────────────────────────────────────────────────────────
describe('POST /api/auth/register', () => {

  it('should register a new customer and return 201 + JWT token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name:     'Test Customer',
      email:    `customer${Date.now()}@test.com`,
      password: 'Test@1234',
      role:     'customer'
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user.role).toBe('customer');
  });

  it('should register a new staff member and return 201 + JWT token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name:     'Test Staff',
      email:    `staff${Date.now()}@test.com`,
      password: 'Staff@1234',
      role:     'staff'
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.user.role).toBe('staff');
  });

  it('should return 400 if name is missing', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email:    'noname@test.com',
      password: 'Test@1234'
    });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

  it('should return 400 if email is missing', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name:     'No Email',
      password: 'Test@1234'
    });
    expect(res.statusCode).toBe(400);
  });

  it('should return 400 if password is missing', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name:  'No Password',
      email: 'nopass@test.com'
    });
    expect(res.statusCode).toBe(400);
  });

  it('should return 409 if email is already registered', async () => {
    const email = `dup${Date.now()}@test.com`;
    await request(app).post('/api/auth/register').send({
      name: 'First', email, password: 'Pass@1234', role: 'customer'
    });
    const res = await request(app).post('/api/auth/register').send({
      name: 'Second', email, password: 'Pass@1234', role: 'customer'
    });
    expect(res.statusCode).toBe(409);
    expect(res.body.message).toMatch(/already/i);
  });

});

// ── LOGIN ─────────────────────────────────────────────────────────────────────
describe('POST /api/auth/login', () => {

  it('should return 200 and JWT token for valid credentials', async () => {
    const email = `valid${Date.now()}@test.com`;
    await request(app).post('/api/auth/register').send({
      name: 'Valid User', email, password: 'Valid@1234', role: 'customer'
    });
    const res = await request(app).post('/api/auth/login').send({
      email, password: 'Valid@1234'
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe(email);
  });

  it('should return 401 for wrong password', async () => {
    const email = `wrongpass${Date.now()}@test.com`;
    await request(app).post('/api/auth/register').send({
      name: 'Wrong Pass', email, password: 'Correct@1234', role: 'customer'
    });
    const res = await request(app).post('/api/auth/login').send({
      email, password: 'WrongPassword'
    });
    expect(res.statusCode).toBe(401);
  });

  it('should return 401 for non-existent email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email:    'doesnotexist@test.com',
      password: 'Any@1234'
    });
    expect(res.statusCode).toBe(401);
  });

  it('should return 400 if email is empty', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: '', password: 'Test@1234'
    });
    expect(res.statusCode).toBe(400);
  });

  it('should return 400 if password is empty', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@test.com', password: ''
    });
    expect(res.statusCode).toBe(400);
  });

});

// ── GET ME ────────────────────────────────────────────────────────────────────
describe('GET /api/auth/me', () => {

  it('should return current user when valid token provided', async () => {
    const email = `me${Date.now()}@test.com`;
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Me User', email, password: 'Me@1234', role: 'customer'
    });
    const token = reg.body.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe(email);
  });

  it('should return 401 if no token provided', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  it('should return 403 if token is invalid', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalidtoken123');
    expect(res.statusCode).toBe(403);
  });

});
