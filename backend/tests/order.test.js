// tests/order.test.js
// Unit tests for Order endpoints
// Tests: Create order, Get all, Get my orders, Update status, Delete

const request = require('supertest');
const app     = require('../server');
require('./setup');

// ── Helpers ───────────────────────────────────────────────────────────────────
const registerAndLogin = async (role) => {
  const email = `${role}${Date.now()}@test.com`;
  const res = await request(app).post('/api/auth/register').send({
    name: `${role} User`, email, password: 'Test@1234', role
  });
  return { token: res.body.token, userId: res.body.user.id };
};

const createMenuItem = async (staffToken) => {
  const res = await request(app)
    .post('/api/menu')
    .set('Authorization', `Bearer ${staffToken}`)
    .send({ name: 'Test Coffee', price: 5.00, category: 'coffee' });
  return res.body.item._id;
};

// ── CREATE ORDER ──────────────────────────────────────────────────────────────
describe('POST /api/orders', () => {

  it('should place an order successfully as customer', async () => {
    const staff    = await registerAndLogin('staff');
    const customer = await registerAndLogin('customer');
    const menuId   = await createMenuItem(staff.token);

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ items: [{ menuItem: menuId, quantity: 2 }] });

    expect(res.statusCode).toBe(201);
    expect(res.body.order).toHaveProperty('_id');
    expect(res.body.order.status).toBe('received');
    expect(res.body.order.total).toBe(10.00);
  });

  it('should return 400 if items array is empty', async () => {
    const customer = await registerAndLogin('customer');
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ items: [] });
    expect(res.statusCode).toBe(400);
  });

  it('should return 401 if no token provided', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [{ menuItem: '000000000000000000000000', quantity: 1 }]
    });
    expect(res.statusCode).toBe(401);
  });

});

// ── GET ALL ORDERS (staff) ────────────────────────────────────────────────────
describe('GET /api/orders', () => {

  it('should return all orders for staff', async () => {
    const staff = await registerAndLogin('staff');
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${staff.token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.orders)).toBe(true);
  });

  it('should return 403 if customer tries to get all orders', async () => {
    const customer = await registerAndLogin('customer');
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${customer.token}`);
    expect(res.statusCode).toBe(403);
  });

  it('should return 401 if no token provided', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.statusCode).toBe(401);
  });

});

// ── GET MY ORDERS (customer) ──────────────────────────────────────────────────
describe('GET /api/orders/my', () => {

  it('should return only the logged-in customer orders', async () => {
    const customer = await registerAndLogin('customer');
    const res = await request(app)
      .get('/api/orders/my')
      .set('Authorization', `Bearer ${customer.token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.orders)).toBe(true);
  });

  it('should return 401 if no token', async () => {
    const res = await request(app).get('/api/orders/my');
    expect(res.statusCode).toBe(401);
  });

});

// ── UPDATE ORDER STATUS ───────────────────────────────────────────────────────
describe('PATCH /api/orders/:id', () => {

  it('should update order status from received to preparing', async () => {
    const staff    = await registerAndLogin('staff');
    const customer = await registerAndLogin('customer');
    const menuId   = await createMenuItem(staff.token);

    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ items: [{ menuItem: menuId, quantity: 1 }] });

    const orderId = order.body.order._id;

    const res = await request(app)
      .patch(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${staff.token}`)
      .send({ status: 'preparing' });

    expect(res.statusCode).toBe(200);
    expect(res.body.order.status).toBe('preparing');
  });

  it('should update order status to ready', async () => {
    const staff    = await registerAndLogin('staff');
    const customer = await registerAndLogin('customer');
    const menuId   = await createMenuItem(staff.token);

    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ items: [{ menuItem: menuId, quantity: 1 }] });

    const orderId = order.body.order._id;

    const res = await request(app)
      .patch(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${staff.token}`)
      .send({ status: 'ready' });

    expect(res.statusCode).toBe(200);
    expect(res.body.order.status).toBe('ready');
  });

  it('should return 400 for invalid status value', async () => {
    const staff    = await registerAndLogin('staff');
    const customer = await registerAndLogin('customer');
    const menuId   = await createMenuItem(staff.token);

    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ items: [{ menuItem: menuId, quantity: 1 }] });

    const res = await request(app)
      .patch(`/api/orders/${order.body.order._id}`)
      .set('Authorization', `Bearer ${staff.token}`)
      .send({ status: 'invalid_status' });

    expect(res.statusCode).toBe(400);
  });

  it('should return 403 if customer tries to update status', async () => {
    const staff    = await registerAndLogin('staff');
    const customer = await registerAndLogin('customer');
    const menuId   = await createMenuItem(staff.token);

    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ items: [{ menuItem: menuId, quantity: 1 }] });

    const res = await request(app)
      .patch(`/api/orders/${order.body.order._id}`)
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ status: 'preparing' });

    expect(res.statusCode).toBe(403);
  });

});

// ── DELETE ORDER ──────────────────────────────────────────────────────────────
describe('DELETE /api/orders/:id', () => {

  it('should delete an order when staff is authenticated', async () => {
    const staff    = await registerAndLogin('staff');
    const customer = await registerAndLogin('customer');
    const menuId   = await createMenuItem(staff.token);

    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ items: [{ menuItem: menuId, quantity: 1 }] });

    const res = await request(app)
      .delete(`/api/orders/${order.body.order._id}`)
      .set('Authorization', `Bearer ${staff.token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
  });

  it('should return 404 if order does not exist', async () => {
    const staff = await registerAndLogin('staff');
    const res = await request(app)
      .delete('/api/orders/000000000000000000000000')
      .set('Authorization', `Bearer ${staff.token}`);
    expect(res.statusCode).toBe(404);
  });

});
