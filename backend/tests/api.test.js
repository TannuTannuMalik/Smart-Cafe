const request = require('supertest');
const mongoose = require('mongoose');
const app      = require('../server');

const TEST_DB = process.env.MONGO_URI || 'mongodb://localhost:27017/smart_cafe_test';

beforeAll(async () => {
  await mongoose.connect(TEST_DB);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

// ── AUTH TESTS ──────────────────────────────────────────────────────────────
describe('POST /api/auth/register', () => {
  it('should register a new user and return JWT token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User', email: `test${Date.now()}@test.com`,
      password: 'Test@1234', role: 'customer'
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.role).toBe('customer');
  });

  it('should return 400 if required fields missing', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'x@x.com' });
    expect(res.statusCode).toBe(400);
  });

  it('should return 409 if email already registered', async () => {
    const email = `dup${Date.now()}@test.com`;
    await request(app).post('/api/auth/register').send({ name:'A', email, password:'pass123', role:'customer' });
    const res = await request(app).post('/api/auth/register').send({ name:'B', email, password:'pass123', role:'customer' });
    expect(res.statusCode).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  it('should return 401 for wrong password', async () => {
    const email = `login${Date.now()}@test.com`;
    await request(app).post('/api/auth/register').send({ name:'U', email, password:'correct', role:'customer' });
    const res = await request(app).post('/api/auth/login').send({ email, password: 'wrong' });
    expect(res.statusCode).toBe(401);
  });

  it('should return 200 and token for valid credentials', async () => {
    const email = `valid${Date.now()}@test.com`;
    await request(app).post('/api/auth/register').send({ name:'V', email, password:'Valid@1234', role:'customer' });
    const res = await request(app).post('/api/auth/login').send({ email, password: 'Valid@1234' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('should return 400 if fields missing', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: '' });
    expect(res.statusCode).toBe(400);
  });
});

// ── MENU TESTS ──────────────────────────────────────────────────────────────
describe('GET /api/menu', () => {
  it('should return 200 and items array', async () => {
    const res = await request(app).get('/api/menu');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('items');
    expect(Array.isArray(res.body.items)).toBe(true);
  });
});

describe('POST /api/menu', () => {
  it('should return 401 without token', async () => {
    const res = await request(app).post('/api/menu').send({ name: 'X', price: 5, category: 'food' });
    expect(res.statusCode).toBe(401);
  });
});

// ── HEALTH CHECK ─────────────────────────────────────────────────────────────
describe('GET /api/health', () => {
  it('should return status OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});
