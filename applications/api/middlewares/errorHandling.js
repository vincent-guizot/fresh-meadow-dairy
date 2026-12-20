'use strict';

const { ERROR_CODES } = require('../constants');
const { sendError } = require('../common/contract/response');

module.exports = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.msg || err.message || 'Internal server error';
  let code = err.code || ERROR_CODES.INTERNAL_SERVER_ERROR;
  let details = err.details;

  switch (err.name) {
    case 'SequelizeValidationError':
      status = 400;
      code = ERROR_CODES.VALIDATION_ERROR;
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        details = err.errors.map((e) => ({ field: e.path, message: e.message }));
        message = err.errors.map((e) => e.message).join(', ');
      }
      break;

    case 'SequelizeUniqueConstraintError':
      status = 409;
      code = ERROR_CODES.CONFLICT;
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        details = err.errors.map((e) => ({ field: e.path, message: e.message }));
        message = err.errors.map((e) => e.message).join(', ');
      } else {
        message = err.msg || 'Resource already exists';
      }
      break;

    case 'Data already exist':
      status = err.status || 409;
      code = ERROR_CODES.CONFLICT;
      message = err.msg || 'Resource already exists';
      break;

    case 'SequelizeDatabaseError':
      status = 500;
      code = ERROR_CODES.INTERNAL_SERVER_ERROR;
      message =
        process.env.NODE_ENV === 'production' ? 'Database operation failed' : err.message || 'Database error';
      break;

    case 'JsonWebTokenError':
    case 'TokenExpiredError':
      status = 401;
      code = ERROR_CODES.UNAUTHORIZED;
      message = 'Invalid or expired authentication token';
      break;

    case 'Unauthorized':
      status = err.status || 401;
      code = ERROR_CODES.UNAUTHORIZED;
      message = err.msg || 'Unauthorized';
      break;

    case 'Forbidden':
      status = 403;
      code = ERROR_CODES.FORBIDDEN;
      message = err.msg || 'You do not have permission to access this resource';
      break;

    case 'NotFound':
      status = 404;
      code = ERROR_CODES.NOT_FOUND;
      message = err.msg || 'Resource not found';
      break;

    default:
      if (status === 400 && code === ERROR_CODES.INTERNAL_SERVER_ERROR) {
        code = ERROR_CODES.VALIDATION_ERROR;
      } else if (status === 401) {
        code = ERROR_CODES.UNAUTHORIZED;
      } else if (status === 403) {
        code = ERROR_CODES.FORBIDDEN;
      } else if (status === 404) {
        code = ERROR_CODES.NOT_FOUND;
      } else if (status === 409) {
        code = ERROR_CODES.CONFLICT;
      }
      break;
  }

  return sendError(res, {
    req,
    statusCode: status,
    message,
    code,
    details,
  });
};
