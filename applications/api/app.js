'use strict';

require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const requestIdMiddleware = require('./middlewares/requestId');
const errorHandling = require('./middlewares/errorHandling');
const router = require('./routes');

const app = express();

// Request correlation & standard middlewares
app.use(requestIdMiddleware);
app.use(express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const corsOrigin = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.trim() : '';
app.use(
  cors({
    origin: corsOrigin ? corsOrigin.split(',').map((o) => o.trim()) : '*',
    credentials: true,
  }),
);

// Routes
app.use(router);

// 404 fallback
app.use((req, res, next) => {
  return next({
    name: 'NotFound',
    status: 404,
    code: 'NOT_FOUND',
    msg: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global 6-key error handler
app.use(errorHandling);

module.exports = app;
