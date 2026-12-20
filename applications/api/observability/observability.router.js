'use strict';

const { Router } = require('express');
const models = require('../models');
const { APP_META, ROLES } = require('../constants');
const { sendSuccess, sendPaginated } = require('../common/contract/response');
const { authentication, requireRoles } = require('../middlewares/auth');

const router = Router();

router.get('/health', async (req, res) => {
  let dbStatus = 'up';
  try {
    await models.sequelize.authenticate();
  } catch {
    dbStatus = 'down';
  }

  return sendSuccess(res, {
    req,
    message: 'Service is healthy',
    data: {
      status: dbStatus === 'up' ? 'ok' : 'degraded',
      service: APP_META.NAME,
      version: APP_META.VERSION,
      database: dbStatus,
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.get('/version', (req, res) => {
  return sendSuccess(res, {
    req,
    message: 'Service version retrieved successfully',
    data: {
      service: APP_META.NAME,
      version: APP_META.VERSION,
      environment: process.env.NODE_ENV || 'development',
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
    },
  });
});

router.get('/public', (req, res) => {
  return sendSuccess(res, {
    req,
    message: 'Public platform metadata retrieved successfully',
    data: {
      name: 'Fresh Meadow Dairy',
      service: APP_META.NAME,
      version: APP_META.VERSION,
      coldChainStandard: '2°C - 4°C Farm-to-Table Cold Chain',
      docsUrl: '/api/docs',
      applications: {
        cms: 'Operations & Cold-Chain CMS (React + Vite)',
        storefront: 'Direct-to-Consumer Storefront (Next.js 14)',
      },
    },
  });
});

router.get('/monitoring', authentication, requireRoles(ROLES.ADMIN), async (req, res, next) => {
  try {
    const [users, categories, products, orders, stockMovements, activityLogs] = await Promise.all([
      models.User.count(),
      models.Category.count(),
      models.Product.count(),
      models.Order.count(),
      models.StockMovement.count(),
      models.ActivityLog.count(),
    ]);

    const mem = process.memoryUsage();
    return sendSuccess(res, {
      req,
      message: 'Monitoring metrics retrieved successfully',
      data: {
        status: 'healthy',
        uptimeSeconds: Math.round(process.uptime()),
        database: {
          status: 'up',
          counts: {
            users,
            categories,
            products,
            orders,
            stockMovements,
            activityLogs,
          },
        },
        memory: {
          rssMb: Math.round(mem.rss / 1024 / 1024),
          heapUsedMb: Math.round(mem.heapUsed / 1024 / 1024),
          heapTotalMb: Math.round(mem.heapTotal / 1024 / 1024),
        },
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/activities', authentication, requireRoles(ROLES.ADMIN), async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const { rows, count } = await models.ActivityLog.findAndCountAll({
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    return sendPaginated(res, {
      req,
      message: 'Activity logs retrieved successfully',
      items: rows,
      page,
      limit,
      total: count,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
