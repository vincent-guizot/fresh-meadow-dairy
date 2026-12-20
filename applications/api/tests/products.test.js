'use strict';

const request = require('supertest');
const app = require('../app.js');
const { User, Product } = require('../models');
const { tokenGenerator } = require('../helpers/jwt');

let ownerToken = '';
let otherUserToken = '';
let ownerUser = null;
let otherUser = null;
let createdProduct = null;

beforeAll(async () => {
  const ownerName = `owner_${Date.now()}`;
  ownerUser = await User.create({
    username: ownerName,
    email: `${ownerName}@freshmeadow.com`,
    password: '123',
    role: 'customer',
  });
  ownerToken = tokenGenerator(ownerUser);

  const otherName = `other_${Date.now()}`;
  otherUser = await User.create({
    username: otherName,
    email: `${otherName}@freshmeadow.com`,
    password: '123',
    role: 'customer',
  });
  otherUserToken = tokenGenerator(otherUser);
});

afterAll(async () => {
  if (createdProduct) {
    await Product.destroy({ where: { id: createdProduct.id } });
  }
  if (ownerUser) {
    await User.destroy({ where: { id: ownerUser.id } });
  }
  if (otherUser) {
    await User.destroy({ where: { id: otherUser.id } });
  }
});

describe('Product Controller & Dairy Management (6-Key Contract + UUID)', () => {
  test('GET /products should return 200 with paginated 6-key envelope', async () => {
    const response = await request(app).get('/products');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.meta).toHaveProperty('pagination');
    expect(response.body.meta.pagination).toHaveProperty('hasNextPage');
    expect(response.body.meta.pagination).toHaveProperty('hasPrevPage');
  });

  test('POST /products should reject without authentication token (401)', async () => {
    const response = await request(app).post('/products').send({
      name: 'Fresh Whole Milk 1L',
      info: 'Pure whole cow milk',
      category: 'Milk',
      price: 28000,
      stock: 48,
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  test('POST /products should reject without image (400)', async () => {
    const response = await request(app)
      .post('/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Fresh Whole Milk 1L',
        info: 'Pure whole cow milk',
        category: 'Milk',
        price: 28000,
        stock: 48,
        image: '',
      });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('POST /products should create dairy product with UUID and camelCase fields (201)', async () => {
    const dairyPayload = {
      name: 'Fresh Whole Milk 1L - Batch FM',
      info: 'Farm-fresh pasteurized milk',
      category: 'Milk',
      image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150',
      price: 28000,
      stock: 48,
      volume: '1 Liter',
      storageTemp: 'Chilled (2°C - 4°C)',
      expiredDate: '2026-11-15',
    };

    const response = await request(app)
      .post('/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(dairyPayload);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('id');
    expect(response.body.data.name).toBe(dairyPayload.name);
    expect(response.body.data.userId).toBe(ownerUser.id);
    createdProduct = response.body.data;
  });

  test('GET /products/:id should return product details and 404 for unknown UUID', async () => {
    const okRes = await request(app).get(`/products/${createdProduct.id}`);
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.id).toBe(createdProduct.id);

    const notFound = await request(app).get('/products/invalid-id');
    expect(notFound.status).toBe(404);
    expect(notFound.body.error.code).toBe('NOT_FOUND');
  });

  test('PUT /products/:id should enforce ownership for customer role (403 vs 200)', async () => {
    const forbidden = await request(app)
      .put(`/products/${createdProduct.id}`)
      .set('Authorization', `Bearer ${otherUserToken}`)
      .send({ price: 31000 });
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.error.code).toBe('FORBIDDEN');

    const updated = await request(app)
      .put(`/products/${createdProduct.id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ price: 31000 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.price).toBe(31000);
  });

  test('DELETE /products/:id should return HTTP 200 with data: null', async () => {
    const delRes = await request(app)
      .delete(`/products/${createdProduct.id}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);
    expect(delRes.body.data).toBeNull();
    createdProduct = null;
  });
});
