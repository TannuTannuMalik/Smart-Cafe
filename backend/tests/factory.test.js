// tests/factory.test.js
// Unit tests for MenuItemFactory (Factory Design Pattern)
// and Health Check endpoint

const request         = require('supertest');
const app             = require('../server');
const MenuItemFactory = require('../utils/menuItemFactory');
require('./setup');

// ── FACTORY PATTERN UNIT TESTS ────────────────────────────────────────────────
describe('MenuItemFactory — Factory Design Pattern', () => {

  it('should create a CoffeeItem with type HOT_BEVERAGE for coffee category', () => {
    const item = MenuItemFactory.create('coffee', 'Flat White', 'Smooth espresso', 5.50);
    expect(item.category).toBe('coffee');
    expect(item.type).toBe('HOT_BEVERAGE');
    expect(item.name).toBe('Flat White');
    expect(item.price).toBe(5.50);
    expect(item.available).toBe(true);
  });

  it('should create a FoodItem with type FOOD for food category', () => {
    const item = MenuItemFactory.create('food', 'Muffin', 'Blueberry muffin', 4.00);
    expect(item.category).toBe('food');
    expect(item.type).toBe('FOOD');
    expect(item.name).toBe('Muffin');
  });

  it('should create a DrinkItem with type COLD_BEVERAGE for drinks category', () => {
    const item = MenuItemFactory.create('drinks', 'Orange Juice', 'Fresh OJ', 5.00);
    expect(item.category).toBe('drinks');
    expect(item.type).toBe('COLD_BEVERAGE');
  });

  it('should create a DessertItem with type DESSERT for desserts category', () => {
    const item = MenuItemFactory.create('desserts', 'Brownie', 'Chocolate brownie', 4.50);
    expect(item.category).toBe('desserts');
    expect(item.type).toBe('DESSERT');
  });

  it('should throw an error for unknown category', () => {
    expect(() => {
      MenuItemFactory.create('unknown', 'Test', 'Test', 5.00);
    }).toThrow();
  });

  it('should throw an error if name is missing', () => {
    expect(() => {
      MenuItemFactory.create('coffee', '', 'desc', 5.00);
    }).toThrow();
  });

  it('should throw an error if price is missing', () => {
    expect(() => {
      MenuItemFactory.create('coffee', 'Latte', 'desc', null);
    }).toThrow();
  });

  it('should set available to true by default', () => {
    const item = MenuItemFactory.create('food', 'Toast', 'Cheese toast', 6.50);
    expect(item.available).toBe(true);
  });

  it('should convert price to float', () => {
    const item = MenuItemFactory.create('coffee', 'Latte', 'desc', '5.50');
    expect(typeof item.price).toBe('number');
    expect(item.price).toBe(5.50);
  });

});

// ── HEALTH CHECK ──────────────────────────────────────────────────────────────
describe('GET /api/health', () => {

  it('should return 200 with status OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
    expect(res.body).toHaveProperty('time');
  });

});
