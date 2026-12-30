'use strict';
require('dotenv').config({ quiet: true });
const { configuration } = require('../app_api/config');
const { startDemo } = require('./lib/demo-server');
async function main() {
  const config = configuration();
  const demo = await startDemo({ httpPort: config.port, mongoPort: Number(process.env.DEMO_MONGO_PORT || 37017), secret: config.secret,
    admin: { email: process.env.ADMIN_EMAIL, name: process.env.ADMIN_NAME, password: process.env.ADMIN_PASSWORD } });
  console.log(`Disposable demo ready at ${demo.url}; administration at /admin/. Local credentials are in .env. All demo data is discarded on exit.`);
  let stopping = false;
  const stop = async () => { if (stopping) return; stopping = true; await demo.stop(); };
  process.once('SIGINT', stop); process.once('SIGTERM', stop);
}
main().catch(() => { console.error('Demo startup failed. Run setup:env, check the ports, and verify that MongoDB test binaries can be downloaded.'); process.exitCode = 1; });
