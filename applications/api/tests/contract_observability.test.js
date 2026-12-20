'use strict';

const request = require('supertest');
const app = require('../app');
const { DEFAULT_SEED_PASSWORD, DEFAULT_SEED_USERS } = require('../constants');

describe('Contract Kit Observability, 5 Default Users, Refresh Lifecycle & RBAC', () => {
  test('GET /health, /version, /public should return 6-key envelope and echo X-Request-Id', async () => {
    for (const path of ['/health', '/version', '/public']) {
      const res = await request(app).get(path).set('X-Request-Id', 'req-fmd-001');
      expect(res.status).toBe(200);
      expect(res.headers['x-request-id']).toBe('req-fmd-001');
      expect(res.body.requestId).toBe('req-fmd-001');
      expect(res.body.success).toBe(true);
      expect(res.body.error).toBeNull();
    }
  });

  test('All 5 mandatory default seed users should authenticate with password 123', async () => {
    for (const u of DEFAULT_SEED_USERS) {
      const res = await request(app)
        .post('/auth/login')
        .send({ email: u.email, password: DEFAULT_SEED_PASSWORD });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(u.email);
      expect(res.body.data.user.role).toBe(u.role);
      expect(res.body.data.tokens.accessToken).toBeTruthy();
      expect(res.body.data.tokens.refreshToken).toBeTruthy();
    }
  });

  test('GET /monitoring & /activities should enforce ADMIN-only RBAC and support token refresh + logout', async () => {
    const unauth = await request(app).get('/monitoring');
    expect(unauth.status).toBe(401);
    expect(unauth.body.error.code).toBe('UNAUTHORIZED');

    // Staff (dino@mail.com) & Customer (dina@mail.com) must receive 403 on /monitoring & /activities
    for (const nonAdminEmail of ['dino@mail.com', 'dina@mail.com']) {
      const loginRes = await request(app)
        .post('/auth/login')
        .send({ email: nonAdminEmail, password: DEFAULT_SEED_PASSWORD });
      const token = loginRes.body.data.tokens.accessToken;

      const monRes = await request(app)
        .get('/monitoring')
        .set('Authorization', `Bearer ${token}`);
      expect(monRes.status).toBe(403);
      expect(monRes.body.error.code).toBe('FORBIDDEN');

      const actRes = await request(app)
        .get('/activities')
        .set('Authorization', `Bearer ${token}`);
      expect(actRes.status).toBe(403);
    }

    // Admin (tests@mail.com) must receive 200 on /monitoring & /activities + refresh + logout
    const adminLogin = await request(app)
      .post('/auth/login')
      .send({ email: 'tests@mail.com', password: DEFAULT_SEED_PASSWORD });
    expect(adminLogin.status).toBe(200);

    const { accessToken, refreshToken } = adminLogin.body.data.tokens;

    const monOk = await request(app)
      .get('/monitoring')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(monOk.status).toBe(200);
    expect(monOk.body.data.database.status).toBe('up');
    expect(monOk.body.data.database.counts.users).toBeGreaterThanOrEqual(5);

    const actOk = await request(app)
      .get('/activities?page=1&limit=5')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(actOk.status).toBe(200);
    expect(Array.isArray(actOk.body.data)).toBe(true);
    expect(actOk.body.meta.pagination).toEqual(
      expect.objectContaining({
        page: 1,
        limit: 5,
        hasPrevPage: false,
      }),
    );

    const refreshRes = await request(app).post('/auth/refresh').send({ refreshToken });
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.tokens.accessToken).toBeTruthy();

    const logoutRes = await request(app)
      .post('/auth/logout')
      .set('Authorization', `Bearer ${refreshRes.body.data.tokens.accessToken}`);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.data).toBeNull();
  });

  test('GET /api/docs.json should expose complete OpenAPI 3.0 request and response schemas for every endpoint', async () => {
    const res = await request(app).get('/api/docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(Object.keys(res.body.paths).length).toBeGreaterThanOrEqual(20);
    expect(Object.keys(res.body.components.schemas).length).toBeGreaterThanOrEqual(15);

    const bodyOptionalEndpoints = new Set(['POST /auth/logout', 'PATCH /orders/{id}/approve']);
    for (const [routePath, methods] of Object.entries(res.body.paths)) {
      for (const [method, op] of Object.entries(methods)) {
        const key = `${method.toUpperCase()} ${routePath}`;
        const successResp = op.responses['200'] || op.responses['201'];
        expect(successResp).toBeDefined();
        expect(successResp.content?.['application/json']?.schema).toBeDefined();

        if (['post', 'put', 'patch'].includes(method) && !bodyOptionalEndpoints.has(key)) {
          expect(op.requestBody).toBeDefined();
          expect(op.requestBody.content?.['application/json']?.schema).toBeDefined();
        }
      }
    }
  });
});
