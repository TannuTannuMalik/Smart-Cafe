// tests/menu.test.js
// Unit tests for Menu endpoints
// Tests: Get all, Get by ID, Create, Update, Delete

const request = require('supertest');
const app     = require('../server');
require('./setup');

// Helper — get staff token
const getStaffToken = async () => {
  const email = `staffmenu${Date.now()}@test.com`;
  const res = await request(app).post('/api/auth/register').send({
    name: 'Staff Menu', email, password: 'Staff@1234', role: 'staff'
  });
  return res.body.token;
};

// Helper — get customer token
const getCustomerToken = async () => {
  const email = `custmenu${Date.now()}@test.com`;
  const res = await request(app).post('/api/auth/register').send({
    name: 'Customer Menu', email, password: 'Cust@1234', role: 'customer'
  });
  return res.body.token;
};

// ── GET ALL MENU ITEMS ────────────────────────────────────────────────────────
describe('GET /api/menu', () => {

  it('should return 200 and items array without auth', async () => {
    const res = await request(app).get('/api/menu');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('items');
    expect(Array.isArray(res.body.items)).toBe(true);
  });

  it('should filter items by category', async () => {
    const res = await request(app).get('/api/menu?category=coffee');
    expect(res.statusCode).toBe(200);
    res.body.items.forEach(item => {
      expect(item.category).toBe('coffee');
    });
  });

});

// ── CREATE MENU ITEM ──────────────────────────────────────────────────────────
describe('POST /api/menu', () => {

  it('should return 401 if no token provided', async () => {
    const res = await request(app).post('/api/menu').send({
      name: 'Test Item', price: 5.00, category: 'food'
    });
    expect(res.statusCode).toBe(401);
  });

  it('should return 403 if customer tries to create item', async () => {
    const token = await getCustomerToken();
    const res = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Item', price: 5.00, category: 'food' });
    expect(res.statusCode).toBe(403);
  });

  it('should create a coffee item using Factory Pattern when staff sends valid data', async () => {
    const token = await getStaffToken();
    const res = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name:        'Test Espresso',
        description: 'Strong coffee',
        price:       4.50,
        category:    'coffee'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.item.name).toBe('Test Espresso');
    expect(res.body.item.category).toBe('coffee');
  });

  it('should create a food item using Factory Pattern', async () => {
    const token = await getStaffToken();
    const res = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name:        'Test Sandwich',
        description: 'Fresh sandwich',
        price:       7.50,
        category:    'food'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.item.category).toBe('food');
  });

  it('should return 400 if required fields are missing', async () => {
    const token = await getStaffToken();
    const res = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'No name or price' });
    expect(res.statusCode).toBe(400);
  });

});

// ── UPDATE MENU ITEM ──────────────────────────────────────────────────────────
describe('PUT /api/menu/:id', () => {

  it('should update a menu item when staff provides valid data', async () => {
    const token = await getStaffToken();

    // Create item first
    const create = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Update Test', price: 3.00, category: 'drinks' });

    const id = create.body.item._id;

    const res = await request(app)
      .put(`/api/menu/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 3.50, description: 'Updated description' });

    expect(res.statusCode).toBe(200);
    expect(res.body.item.price).toBe(3.50);
  });

  it('should return 404 if item does not exist', async () => {
    const token = await getStaffToken();
    const res = await request(app)
      .put('/api/menu/000000000000000000000000')
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 5.00 });
    expect(res.statusCode).toBe(404);
  });

});

// ── DELETE MENU ITEM ──────────────────────────────────────────────────────────
describe('DELETE /api/menu/:id', () => {

  it('should delete a menu item when staff is authenticated', async () => {
    const token = await getStaffToken();

    // Create item first
    const create = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Delete Test', price: 2.50, category: 'desserts' });

    const id = create.body.item._id;

    const res = await request(app)
      .delete(`/api/menu/${id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
  });

  it('should return 401 if no token provided', async () => {
    const res = await request(app).delete('/api/menu/000000000000000000000000');
    expect(res.statusCode).toBe(401);
  });

});
