'use strict';

const request = require('supertest');
const app = require('../app.js');
const { User } = require('../models');
const { tokenGenerator } = require('../helpers/jwt');

let authToken = '';
let testUser = null;

beforeAll(async () => {
  const username = `test_admin_${Date.now()}`;
  const email = `${username}@freshmeadow.com`;
  testUser = await User.create({
    username,
    email,
    password: '123',
    role: 'admin',
  });
  authToken = tokenGenerator(testUser);
});

afterAll(async () => {
  if (testUser) {
    await User.destroy({ where: { id: testUser.id } });
  }
});

function expectEnvelope(body, success = true) {
  expect(Object.keys(body).sort()).toEqual([
    'data',
    'error',
    'message',
    'meta',
    'requestId',
    'success',
  ]);
  expect(body.success).toBe(success);
  if (success) {
    expect(body.error).toBeNull();
  } else {
    expect(body.data).toBeNull();
    expect(body.meta).toBeNull();
    expect(body.error).toHaveProperty('code');
  }
}

describe('User Controller & Auth Flow (6-Key Contract)', () => {
  test('GET / should return 200 with 6-key envelope', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expectEnvelope(res.body, true);
    expect(res.body.data.status).toBe('online');
  });

  test('POST /users/register should create a new user with UUID and 6-key envelope (201)', async () => {
    const unique = Date.now();
    const res = await request(app).post('/users/register').send({
      username: `staff_${unique}`,
      email: `staff_${unique}@freshmeadow.com`,
      password: '123',
    });
    expect(res.status).toBe(201);
    expectEnvelope(res.body, true);
    expect(res.body.data.user).toHaveProperty('id');
    expect(res.body.data.user.email).toBe(`staff_${unique}@freshmeadow.com`);
    expect(res.body.data.user).not.toHaveProperty('password');
    expect(res.body.data.tokens.accessToken).toBeTruthy();
    expect(res.body.data.tokens.refreshToken).toBeTruthy();

    await User.destroy({ where: { id: res.body.data.user.id } });
  });

  test('POST /users/register should return 400 when duplicate email is used', async () => {
    const res = await request(app).post('/users/register').send({
      username: `duplicate_${Date.now()}`,
      email: testUser.email,
      password: '123',
    });
    expect(res.status).toBe(400);
    expectEnvelope(res.body, false);
  });

  test('POST /users/register should return 400 when required fields are missing', async () => {
    const res = await request(app).post('/users/register').send({
      username: '',
      password: '',
    });
    expect(res.status).toBe(400);
    expectEnvelope(res.body, false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('POST /users/login should return 200, tokens, and user for valid credentials', async () => {
    const res = await request(app).post('/users/login').send({
      username: testUser.email,
      password: '123',
    });
    expect(res.status).toBe(200);
    expectEnvelope(res.body, true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.access_token).toBe(res.body.data.accessToken);
    expect(res.body.data.user.email).toBe(testUser.email);
  });

  test('POST /users/login should return 401 for wrong password', async () => {
    const res = await request(app).post('/users/login').send({
      username: testUser.email,
      password: 'wrongpassword',
    });
    expect(res.status).toBe(401);
    expectEnvelope(res.body, false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  test('GET /users/me should return authenticated user profile', async () => {
    const res = await request(app)
      .get('/users/me')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expectEnvelope(res.body, true);
    expect(res.body.data.id).toBe(testUser.id);
  });
});
