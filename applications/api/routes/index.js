'use strict';

const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const { APP_META } = require('../constants');
const { sendSuccess } = require('../common/contract/response');
const { openApiSpec } = require('../docs/openapi');
const observabilityRouter = require('../observability/observability.router');
const authRoutes = require('./auth');
const userRoutes = require('./user');
const productRoutes = require('./product');
const categoryRoutes = require('./category');
const orderRoutes = require('./order');
const inventoryRoutes = require('./inventory');
const overviewRoutes = require('./overview');

const router = Router();

// Root info endpoint (6-key envelope)
router.get('/', (req, res) => {
  return sendSuccess(res, {
    req,
    message: 'Fresh Meadow Dairy API Engine is online',
    data: {
      service: APP_META.NAME,
      version: APP_META.VERSION,
      status: 'online',
      docsUrl: '/api/docs',
      timestamp: new Date().toISOString(),
    },
  });
});

// OpenAPI / Swagger UI
router.get('/api/docs.json', (req, res) => res.json(openApiSpec));
router.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Observability endpoints (/health, /version, /public, /monitoring, /activities)
router.use(observabilityRouter);

// API Domain Sub-routers
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/orders', orderRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/overview', overviewRoutes);

// Convenience role-filtered aliases used by CMS
router.use('/customers', (req, res, next) => {
  req.query.role = 'customer';
  return userRoutes(req, res, next);
});

router.use('/staff', (req, res, next) => {
  req.query.role = 'staff,admin';
  return userRoutes(req, res, next);
});

module.exports = router;
