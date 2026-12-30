'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connect } = require('../app_api/database/connect');
const { configuration } = require('../app_api/config');
const { hashPassword, verifyPassword } = require('../app_api/services/passwords');
const { parse, tripInput } = require('../app_api/validation');
const { createApp } = require('../app');
const { seed } = require('../scripts/seed');
let mongo, database, server, base, config, admin, token, travelerToken;
const password = 'Integration fixture password 2026!';
const trip = { code: 'TEST2027', name: 'Test Coast', length: '2 nights / 3 days', start: '2027-05-10', resort: 'Sample Lodge', perPerson: '450.25', image: 'reef1.jpg', description: 'An isolated test itinerary.' };
async function request(path, { method = 'GET', body, bearer, headers = {} } = {}) {
  const response = await fetch(base + path, { method, headers: { ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(bearer ? { authorization: `Bearer ${bearer}` } : {}), ...headers }, body: body !== undefined ? JSON.stringify(body) : undefined });
  const text = await response.text();
  return { status: response.status, headers: response.headers, text, data: response.headers.get('content-type')?.includes('application/json') && text ? JSON.parse(text) : null };
}
before(async () => {
  config = { ...configuration({ JWT_SECRET: randomBytes(48).toString('base64url'), HOST: '127.0.0.1', PORT: String(process.env.TEST_HTTP_PORT || 34261) }), authLimit: 20, signupLimit: 20 };
  mongo = await MongoMemoryServer.create({ binary: { version: process.env.MONGOMS_VERSION || '8.3.16' }, instance: { port: Number(process.env.TEST_MONGO_PORT || 37739), ip: '127.0.0.1', args: process.platform === 'win32' ? [] : ['--nounixsocket'] } });
  database = await connect(mongo.getUri('travlr_api_test'));
  await seed(database.Trip);
  admin = await database.User.create({ name: 'Test administrator', email: 'admin@example.test', role: 'admin', passwordHash: await hashPassword(password) });
  server = createApp({ ...database, config }).listen(config.port, config.host); await once(server, 'listening');
  base = `http://${config.host}:${config.port}`;
});
after(async () => { if (server) await new Promise(resolve => server.close(resolve)); if (database) await database.connection.close(); if (mongo) await mongo.stop(); });

test('configuration rejects missing or short secrets and invalid ports', () => {
  assert.throws(() => configuration({}), /JWT_SECRET/);
  assert.throws(() => configuration({ JWT_SECRET: 'short' }), /JWT_SECRET/);
  assert.throws(() => configuration({ JWT_SECRET: 'x'.repeat(48), PORT: 'not-a-port' }), /PORT/);
});
test('passwords receive independent salts and verify through the established scrypt API', async () => {
  const a = await hashPassword(password), b = await hashPassword(password);
  assert.notEqual(a, b); assert.equal(await verifyPassword(password, a), true);
  assert.equal(await verifyPassword('different password', a), false); assert.equal(await verifyPassword(password, 'legacy-format'), false);
});
test('trip validation rejects invalid dates, prices, unknown fields and path-like image names', () => {
  for (const change of [{ start: '2027-02-31' }, { perPerson: '-1' }, { perPerson: '4.123' }, { perPerson: true }, { code: '<script>' }, { image: '../secret.jpg' }, { extra: 'not accepted' }]) assert.throws(() => parse(tripInput, { ...trip, ...change }));
});
test('health confirms a connected database', async () => { const result = await request('/health'); assert.equal(result.status, 200); assert.equal(result.data.status, 'ready'); });
test('sample seed is repeatable and does not overwrite an existing edited trip', async () => {
  await database.Trip.updateOne({ code: 'GALR210214' }, { $set: { name: 'Retained local edit' } });
  await seed(database.Trip); assert.equal(await database.Trip.countDocuments(), 3);
  assert.equal((await database.Trip.findOne({ code: 'GALR210214' })).name, 'Retained local edit');
  await database.Trip.updateOne({ code: 'GALR210214' }, { $set: { name: 'Gale Reef' } });
});
test('public listing and corrected trip-code route read the same database records', async () => {
  const list = await request('/api/trips'); assert.equal(list.status, 200); assert.equal(list.data.length, 3);
  const detail = await request('/api/trips/GALR210214'); assert.equal(detail.status, 200); assert.equal(detail.data.code, 'GALR210214'); assert.equal(Array.isArray(detail.data), false);
});
test('missing records, malformed codes and empty search results are distinguished', async () => {
  assert.equal((await request('/api/trips/ABSENT2027')).status, 404);
  assert.equal((await request('/api/trips/a')).status, 400);
  assert.deepEqual((await request('/api/trips?q=no-such-resort')).data, []);
  assert.equal((await request('/api/trips?q=%5B')).status, 200);
});
test('write operations reject anonymous callers', async () => {
  for (const method of ['POST', 'PUT', 'DELETE']) assert.equal((await request(method === 'POST' ? '/api/trips' : '/api/trips/GALR210214', { method, ...(method !== 'DELETE' ? { body: trip } : {}) })).status, 401);
});
test('login returns a short-lived session without password hashes or salts', async () => {
  const result = await request('/api/login', { method: 'POST', body: { email: 'ADMIN@example.test', password } });
  assert.equal(result.status, 200); token = result.data.token; assert.equal(result.data.user.role, 'admin');
  const payload = jwt.decode(token); assert.equal(payload.exp - payload.iat, 3600);
  assert.equal(result.text.includes('passwordHash'), false); assert.equal(result.headers.get('cache-control'), 'no-store');
});
test('wrong passwords and unknown users receive the same generic response', async () => {
  const a = await request('/api/login', { method: 'POST', body: { email: 'admin@example.test', password: 'incorrect' } });
  const b = await request('/api/login', { method: 'POST', body: { email: 'absent@example.test', password: 'incorrect' } });
  assert.equal(a.status, 401); assert.deepEqual(a.data, b.data);
});
test('registration creates a traveler and refuses client-supplied administrator roles', async () => {
  const body = { email: 'traveler@example.test', name: 'Test traveler', password };
  const privilege = await request('/api/register', { method: 'POST', body: { ...body, role: 'admin' } }); assert.equal(privilege.status, 400);
  const result = await request('/api/register', { method: 'POST', body }); assert.equal(result.status, 201); assert.equal(result.data.user.role, 'traveler'); travelerToken = result.data.token;
  assert.equal((await request('/api/register', { method: 'POST', body })).status, 409);
});
test('authenticated travelers cannot create, update or delete trips', async () => {
  for (const method of ['POST', 'PUT', 'DELETE']) assert.equal((await request(method === 'POST' ? '/api/trips' : '/api/trips/GALR210214', { method, bearer: travelerToken, ...(method !== 'DELETE' ? { body: trip } : {}) })).status, 403);
});
test('invalid, expired, wrong-audience and wrong-algorithm tokens are rejected', async () => {
  const claims = { subject: String(admin._id), issuer: config.issuer, audience: config.audience };
  for (const bearer of ['not-a-token', jwt.sign({}, config.secret, { ...claims, expiresIn: -1 }), jwt.sign({}, config.secret, { ...claims, audience: 'different-app' }), jwt.sign({}, config.secret, { ...claims, algorithm: 'HS384' })]) assert.equal((await request('/api/me', { bearer })).status, 401);
});
test('current identity uses a database lookup and omits private credential fields', async () => {
  const result = await request('/api/me', { bearer: token }); assert.equal(result.status, 200); assert.equal(result.data.email, 'admin@example.test'); assert.equal(result.text.includes('passwordHash'), false);
});
test('administrator creates a validated trip with a unique code', async () => {
  const result = await request('/api/trips', { method: 'POST', bearer: token, body: trip }); assert.equal(result.status, 201); assert.equal(result.data.perPerson, '450.25'); assert.equal(result.headers.get('location'), '/api/trips/TEST2027');
  assert.equal((await request('/api/trips', { method: 'POST', bearer: token, body: trip })).status, 409);
});
test('administrator updates a trip while preserving its identifier', async () => {
  const result = await request('/api/trips/TEST2027', { method: 'PUT', bearer: token, body: { ...trip, name: 'Updated Coast', perPerson: 500 } }); assert.equal(result.status, 200); assert.equal(result.data.name, 'Updated Coast'); assert.equal(result.data.perPerson, '500.00');
  assert.equal((await request('/api/trips/TEST2027', { method: 'PUT', bearer: token, body: { ...trip, code: 'OTHER2027' } })).status, 400);
});
test('public pages escape administrator-provided descriptions and names', async () => {
  await request('/api/trips/TEST2027', { method: 'PUT', bearer: token, body: { ...trip, name: '<img src=x onerror=alert(1)>', description: '<script>window.untrusted=true</script>' } });
  const result = await request('/travel/TEST2027'); assert.equal(result.status, 200); assert.equal(result.text.includes('<script>window.untrusted'), false); assert.match(result.text, /&lt;script&gt;/);
});
test('administrator deletes a record and repeated deletion returns not found', async () => {
  assert.equal((await request('/api/trips/TEST2027', { method: 'DELETE', bearer: token })).status, 204);
  assert.equal((await request('/api/trips/TEST2027', { method: 'DELETE', bearer: token })).status, 404);
});
test('revoking an administrator role takes effect even for an already issued token', async () => {
  await database.User.updateOne({ _id: admin._id }, { $set: { role: 'traveler' } });
  assert.equal((await request('/api/trips', { method: 'POST', bearer: token, body: trip })).status, 403);
  await database.User.updateOne({ _id: admin._id }, { $set: { role: 'admin' } });
});
test('CORS permits the configured origin and rejects an unapproved browser origin', async () => {
  const ok = await request('/api/trips', { headers: { origin: config.allowedOrigins[0] } }); assert.equal(ok.headers.get('access-control-allow-origin'), config.allowedOrigins[0]);
  assert.equal((await request('/api/trips', { headers: { origin: 'https://unapproved.example.test' } })).status, 403);
  assert.equal((await request('/api/trips', { method: 'OPTIONS', headers: { origin: config.allowedOrigins[0], 'access-control-request-method': 'POST' } })).status, 204);
});
test('malformed JSON and oversized bodies receive bounded JSON errors', async () => {
  const malformed = await fetch(base + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' }); assert.equal(malformed.status, 400);
  const oversized = await request('/api/login', { method: 'POST', body: { email: 'a@example.test', password: 'x'.repeat(40000) } }); assert.equal(oversized.status, 413);
});
test('unexpected database errors are sanitized and do not hang the request', async () => {
  const find = database.Trip.find;
  database.Trip.find = () => { throw new Error('internal private fixture detail'); };
  try { const result = await request('/api/trips'); assert.equal(result.status, 500); assert.equal(result.text.includes('private fixture'), false); }
  finally { database.Trip.find = find; }
});
test('public pages, local assets, unknown routes and security headers respond correctly', async () => {
  for (const path of ['/', '/travel', '/travel/GALR210214', '/images/reef1.jpg']) assert.equal((await request(path)).status, 200);
  const missing = await request('/api/unknown'); assert.equal(missing.status, 404); assert.equal(missing.headers.get('content-type').includes('json'), true);
  const page = await request('/'); assert.equal(page.headers.get('x-powered-by'), null); assert.match(page.headers.get('content-security-policy'), /script-src 'self'/); assert.equal((await request('/unknown-page')).status, 404);
});
test('login throttling limits repeated failed attempts', async () => {
  let result;
  for (let i = 0; i < 25; ++i) result = await request('/api/login', { method: 'POST', body: { email: 'absent@example.test', password: 'wrong' } });
  assert.equal(result.status, 429);
});
