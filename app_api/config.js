'use strict';
function configuration(env = process.env) {
  const secret = env.JWT_SECRET;
  if (typeof secret !== 'string' || Buffer.byteLength(secret) < 32) {
    throw new Error('JWT_SECRET must contain at least 32 bytes. Run npm run setup:env.');
  }
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be a valid TCP port.');
  const host = env.HOST || '127.0.0.1';
  return {
    host, port, secret,
    databaseUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/travlr',
    issuer: 'travlr-getaways', audience: 'travlr-admin',
    allowedOrigins: (env.CORS_ORIGINS || `http://localhost:4200,http://localhost:${port},http://${host}:${port}`).split(',').map(s => s.trim()).filter(Boolean),
    authLimit: 10, signupLimit: 5,
    production: env.NODE_ENV === 'production'
  };
}
module.exports = { configuration };
