'use strict';

const jwt = require('jsonwebtoken');

const getAccessSecret = () =>
  process.env.JWT_ACCESS_SECRET || process.env.SECRET_KEY || 'fmd-default-access-secret';

const getRefreshSecret = () =>
  process.env.JWT_REFRESH_SECRET || `${getAccessSecret()}-refresh`;

const tokenGenerator = (user) => {
  const { id, username, email, role, name } = user;
  return jwt.sign(
    {
      id,
      sub: id,
      username,
      name: name || username,
      email,
      role: role || 'customer',
      type: 'access',
    },
    getAccessSecret(),
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '7d' },
  );
};

const refreshTokenGenerator = (user) => {
  const { id, username, email, role } = user;
  return jwt.sign(
    {
      id,
      sub: id,
      username,
      email,
      role: role || 'customer',
      type: 'refresh',
    },
    getRefreshSecret(),
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' },
  );
};

const tokenVerifier = (token) => {
  return jwt.verify(token, getAccessSecret());
};

const refreshTokenVerifier = (token) => {
  return jwt.verify(token, getRefreshSecret());
};

module.exports = {
  tokenGenerator,
  refreshTokenGenerator,
  tokenVerifier,
  refreshTokenVerifier,
};
