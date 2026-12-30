'use strict';
const express = require('express');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const { parse, registrationInput, loginInput } = require('../validation');
const { hashPassword, verifyPassword } = require('../services/passwords');
const { problem } = require('../errors');
const profile = user => ({ id: String(user._id), name: user.name, email: user.email, role: user.role || 'traveler' });
function apiRouter({ User, trips, config }) {
  const router = express.Router();
  const limit = (max, windowMs, skipSuccessfulRequests = false) => rateLimit({
    windowMs, limit: max, standardHeaders: 'draft-8', legacyHeaders: false,
    skipSuccessfulRequests,
    handler: (req, res) => res.status(429).json({ error: { code: 'RATE_LIMIT', message: 'Too many attempts. Try again later.' } })
  });
  const issue = user => ({ token: jwt.sign({}, config.secret, { algorithm: 'HS256', subject: String(user._id), issuer: config.issuer, audience: config.audience, expiresIn: '1h' }), user: profile(user) });
  async function authenticated(req, res, next) {
    const match = /^Bearer ([^\s]+)$/.exec(req.get('authorization') || '');
    if (!match) throw problem(401, 'AUTH_REQUIRED', 'Sign in to continue.');
    let payload;
    try { payload = jwt.verify(match[1], config.secret, { algorithms: ['HS256'], issuer: config.issuer, audience: config.audience }); }
    catch { throw problem(401, 'INVALID_TOKEN', 'Your session is invalid or expired. Sign in again.'); }
    if (!payload || typeof payload !== 'object' || typeof payload.sub !== 'string' || !/^[0-9a-f]{24}$/.test(payload.sub)) throw problem(401, 'INVALID_TOKEN', 'Your session is invalid.');
    const user = await User.findById(payload.sub);
    if (!user) throw problem(401, 'INVALID_TOKEN', 'Your session is invalid.');
    req.user = user;
    next();
  }
  function administrator(req, res, next) {
    if (req.user.role !== 'admin') throw problem(403, 'ADMIN_REQUIRED', 'Administrator access is required.');
    next();
  }
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  router.post('/register', limit(config.signupLimit, 60 * 60 * 1000), async (req, res) => {
    const input = parse(registrationInput, req.body);
    const user = await User.create({ name: input.name, email: input.email, passwordHash: await hashPassword(input.password), role: 'traveler' });
    res.status(201).json(issue(user));
  });
  router.post('/login', limit(config.authLimit, 15 * 60 * 1000, true), async (req, res) => {
    const input = parse(loginInput, req.body);
    const user = await User.findOne({ email: input.email }).select('+passwordHash');
    const valid = await verifyPassword(input.password, user?.passwordHash);
    if (!user || !valid) throw problem(401, 'BAD_CREDENTIALS', 'Invalid email or password.');
    res.json(issue(user));
  });
  router.get('/me', authenticated, (req, res) => res.json(profile(req.user)));
  router.get('/images', (req, res) => res.json(['reef1.jpg', 'reef2.jpg', 'reef3.jpg', 'sea-sound.jpg', 'kayak.jpg']));
  router.get('/trips', async (req, res) => res.json(await trips.list(req.query.q || '')));
  router.get('/trips/:tripCode', async (req, res) => res.json(await trips.find(req.params.tripCode)));
  router.post('/trips', authenticated, administrator, async (req, res) => {
    const trip = await trips.create(req.body);
    res.location(`/api/trips/${trip.code}`).status(201).json(trip);
  });
  router.put('/trips/:tripCode', authenticated, administrator, async (req, res) => res.json(await trips.update(req.params.tripCode, req.body)));
  router.delete('/trips/:tripCode', authenticated, administrator, async (req, res) => { await trips.remove(req.params.tripCode); res.status(204).end(); });
  router.use((req, res, next) => next(problem(404, 'NOT_FOUND', 'API endpoint not found.')));
  return router;
}
module.exports = { apiRouter, profile };
