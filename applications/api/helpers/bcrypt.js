'use strict';

const bcrypt = require('bcryptjs');

const getSaltRounds = () => {
  const parsed = Number(process.env.SALT_ROUND);
  return Number.isInteger(parsed) && parsed >= 4 && parsed <= 14 ? parsed : 10;
};

const encryptPwd = (pwd) => {
  return bcrypt.hashSync(String(pwd), getSaltRounds());
};

const decryptPwd = (pwd, hashPwd) => {
  if (!pwd || !hashPwd) return false;
  try {
    return bcrypt.compareSync(String(pwd), String(hashPwd));
  } catch {
    return false;
  }
};

module.exports = {
  encryptPwd,
  decryptPwd,
};
