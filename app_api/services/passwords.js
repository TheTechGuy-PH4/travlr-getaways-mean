'use strict';
const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const derive = promisify(scrypt);
const settings = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const dummyHash = `scrypt$32768$8$1$${'0'.repeat(32)}$${'0'.repeat(128)}`;
async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password, salt, 64, settings);
  return `scrypt$32768$8$1$${salt}$${hash.toString('hex')}`;
}
async function verifyPassword(password, stored) {
  const parts = (stored || dummyHash).split('$');
  if (parts.length !== 6 || parts.slice(0, 4).join('$') !== 'scrypt$32768$8$1' || !/^[0-9a-f]{32}$/.test(parts[4]) || !/^[0-9a-f]{128}$/.test(parts[5])) return false;
  const candidate = await derive(password, parts[4], 64, settings);
  return timingSafeEqual(candidate, Buffer.from(parts[5], 'hex'));
}
module.exports = { hashPassword, verifyPassword };
