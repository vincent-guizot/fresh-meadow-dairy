'use strict';

const request = require('supertest');
const app = require('../app');
const { User, Category, Product, Order } = require('../models');

describe('Orders, Categories, Inventory & Overview Endpoints', () => {
  let adminToken;
  let adminUser;
  let testCategory;
  let testProduct;

  beforeAll(async () => {
    const adminEmail = `admin_test_${Date.now()}@freshmeadow.com`;
    const regRes = await request(app).post('/users/register').send({
      username: `adm_${Date.now()}`,
      email: adminEmail,
      password: '123',
      role: 'admin',
    });

    adminToken = regRes.body.data.accessToken;
    adminUser = regRes.body.data.user;

    testCategory = await Category.create({
      name: 'Test Milk',
      slug: `test-milk-${Date.now()}`,
      description: 'Test category',
    });

    testProduct = await Product.create({
      name: `Test Fresh Milk ${Date.now()}`,
      info: 'Pure milk',
      category: 'Milk',
      categoryId: testCategory.id,
      price: 30000,
      stock: 25,
      image: '/assets/prod-milk.png',
      userId: adminUser.id,
    });
  });

  afterAll(async () => {
    if (testProduct) await Product.destroy({ where: { id: testProduct.id } });
    if (testCategory) await Category.destroy({ where: { id: testCategory.id } });
    if (adminUser) await User.destroy({ where: { id: adminUser.id } });
  });

  test('GET & POST & DELETE /categories should follow 6-key contract', async () => {
    const res = await request(app).get('/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);

    const createRes = await request(app)
      .post('/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Handcrafted Cheese',
        slug: `cheese-${Date.now()}`,
        description: 'Artisan cheese',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data).toHaveProperty('id');

    const delRes = await request(app)
      .delete(`/categories/${createRes.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.data).toBeNull();
  });

  test('POST /orders, PATCH approve/status, GET /orders, and DELETE /orders/:id should progress cleanly', async () => {
    const initialStock = testProduct.stock;
    const createRes = await request(app)
      .post('/orders')
      .send({
        customerName: 'Ahmad Fauzi',
        customerEmail: 'ahmad@mail.com',
        customerPhone: '+62 812-9876-5432',
        shippingAddress: 'Jl. Dago No. 12, Bandung',
        deliverySlot: 'morning',
        paymentMethod: 'QRIS',
        subtotal: 60000,
        shippingFee: 15000,
        total: 75000,
        items: [
          {
            id: testProduct.id,
            name: testProduct.name,
            price: testProduct.price,
            quantity: 2,
            image: testProduct.image,
          },
        ],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    expect(createRes.body.data).toHaveProperty('id');
    expect(createRes.body.data).toHaveProperty('orderId');

    const orderUuid = createRes.body.data.id;
    const orderNumber = createRes.body.data.orderNumber;

    const updatedProd = await Product.findByPk(testProduct.id);
    expect(updatedProd.stock).toBe(initialStock - 2);

    const approveRes = await request(app)
      .patch(`/orders/${orderNumber}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.status).toBe('Confirmed');

    const shipRes = await request(app)
      .patch(`/orders/${orderUuid}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Shipped', note: 'Dispatched via cold truck' });
    expect(shipRes.status).toBe(200);
    expect(shipRes.body.data.status).toBe('Shipped');

    const listRes = await request(app).get('/orders');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.some((o) => o.id === orderUuid)).toBe(true);

    const delRes = await request(app)
      .delete(`/orders/${orderUuid}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.data).toBeNull();
  });

  test('POST /inventory/record & GET /overview should return 6-key envelopes', async () => {
    const recRes = await request(app)
      .post('/inventory/record')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        productId: testProduct.id,
        type: 'IN',
        quantity: 5,
        reason: 'Cold storage restock',
      });
    expect(recRes.status).toBe(201);
    expect(recRes.body.success).toBe(true);
    expect(recRes.body.data.movement.quantity).toBe(5);

    const ovRes = await request(app).get('/overview');
    expect(ovRes.status).toBe(200);
    expect(ovRes.body.success).toBe(true);
    expect(ovRes.body.data).toHaveProperty('totalProducts');
  });
});
