'use strict';

const { randomUUID } = require('crypto');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

function buildPaginationMeta(page, limit, total) {
  const safeLimit = Math.max(1, Number(limit) || 20);
  const safePage = Math.max(1, Number(page) || 1);
  const safeTotal = Math.max(0, Number(total) || 0);
  const totalPages = safeTotal === 0 ? 0 : Math.ceil(safeTotal / safeLimit);

  return {
    page: safePage,
    limit: safeLimit,
    total: safeTotal,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPrevPage: safePage > 1,
  };
}

function getRequestId(req, res) {
  const reqId = req?.requestId || res?.getHeader?.('X-Request-Id') || randomUUID();
  if (res && typeof res.setHeader === 'function' && !res.headersSent) {
    res.setHeader('X-Request-Id', reqId);
  }
  return reqId;
}

function sendSuccess(
  res,
  {
    req,
    statusCode = 200,
    message = 'Request processed successfully',
    data = null,
    meta = null,
  } = {},
) {
  const requestId = getRequestId(req || res.req, res);
  return res.status(statusCode).json({
    success: true,
    message,
    data: data === undefined ? null : data,
    meta: meta === undefined ? null : meta,
    error: null,
    requestId,
  });
}

function sendPaginated(
  res,
  {
    req,
    statusCode = 200,
    message = 'Request processed successfully',
    items = [],
    page = 1,
    limit = 20,
    total = 0,
    extraMeta = {},
  } = {},
) {
  return sendSuccess(res, {
    req,
    statusCode,
    message,
    data: items,
    meta: {
      ...extraMeta,
      pagination: buildPaginationMeta(page, limit, total),
    },
  });
}

function sendError(
  res,
  {
    req,
    statusCode = 500,
    message = 'Internal server error',
    code = 'INTERNAL_SERVER_ERROR',
    details,
  } = {},
) {
  const requestId = getRequestId(req || res.req, res);
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    meta: null,
    error: {
      code,
      ...(details !== undefined && details !== null ? { details } : {}),
    },
    requestId,
  });
}

async function recordActivity(models, payload) {
  try {
    if (!models?.ActivityLog) return;
    await models.ActivityLog.create({
      id: randomUUID(),
      actorId: isUuid(payload.actorId) ? payload.actorId : null,
      actorEmail: payload.actorEmail || null,
      action: payload.action,
      resource: payload.resource || null,
      method: payload.method || null,
      path: payload.path || null,
      statusCode: payload.statusCode || null,
      requestId: payload.requestId || null,
      metadata: payload.metadata || null,
    });
  } catch {
    // Never fail main HTTP handler if audit insert fails
  }
}

module.exports = {
  isUuid,
  buildPaginationMeta,
  sendSuccess,
  sendPaginated,
  sendError,
  recordActivity,
};
