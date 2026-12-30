'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const target = path.join(__dirname, '../.env');
const data = [
  'HOST=127.0.0.1', 'PORT=3000', 'MONGODB_URI=mongodb://127.0.0.1:27017/travlr',
  `JWT_SECRET=${randomBytes(48).toString('base64url')}`,
  'ADMIN_EMAIL=admin@example.test', 'ADMIN_NAME="Local administrator"',
  `ADMIN_PASSWORD=${randomBytes(24).toString('base64url')}`, ''
].join('\n');
try {
  fs.writeFileSync(target, data, { flag: 'wx', mode: 0o600 });
  console.log('Created ignored .env with generated local credentials. Review that file locally before provisioning the administrator; no credentials were printed.');
} catch (error) {
  if (error.code === 'EEXIST') console.log('.env already exists; no changes made.');
  else throw error;
}
