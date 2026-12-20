'use strict';

const { Product } = require('../models');
const { tokenVerifier } = require('../helpers/jwt');
const { isUuid } = require('../common/contract/response');
const { ROLES } = require('../constants');

const authentication = (req, res, next) => {
  let token = req.headers.authorization;
  if (token && token.startsWith('Bearer ')) {
    token = token.slice(7).trim();
  } else if (req.headers.access_token) {
    token = req.headers.access_token;
  }

  if (!token) {
    return next({
      name: 'Unauthorized',
      status: 401,
      code: 'UNAUTHORIZED',
      msg: 'Authentication token is missing',
    });
  }

  try {
    const decoded = tokenVerifier(token);
    if (decoded.type && decoded.type !== 'access') {
      return next({
        name: 'Unauthorized',
        status: 401,
        code: 'UNAUTHORIZED',
        msg: 'Invalid access token type',
      });
    }
    req.userData = decoded;
    req.user = decoded;
    return next();
  } catch (err) {
    return next(err);
  }
};

const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    const userRole = String(req.user?.role || '').toLowerCase();
    const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());
    if (!userRole || !normalizedAllowed.includes(userRole)) {
      return next({
        name: 'Forbidden',
        status: 403,
        code: 'FORBIDDEN',
        msg: 'Insufficient permissions for this resource',
      });
    }
    return next();
  };
};

const authorization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userData && req.userData.id;
    const userRole = String(req.userData?.role || '').toLowerCase();

    if (!isUuid(id)) {
      return next({
        name: 'NotFound',
        status: 404,
        code: 'NOT_FOUND',
        msg: 'Product not found',
      });
    }

    const product = await Product.findByPk(id);
    if (!product) {
      return next({
        name: 'NotFound',
        status: 404,
        code: 'NOT_FOUND',
        msg: 'Product not found',
      });
    }

    const isStaffOrAdmin = userRole === ROLES.ADMIN || userRole === ROLES.STAFF;
    if (!isStaffOrAdmin && product.userId !== userId) {
      return next({
        name: 'Forbidden',
        status: 403,
        code: 'FORBIDDEN',
        msg: 'You do not have permission to modify this product',
      });
    }

    req.product = product;
    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  authentication,
  requireRoles,
  authorization,
};
