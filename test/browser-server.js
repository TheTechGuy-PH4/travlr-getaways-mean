'use strict';
const { startDemo } = require('../scripts/lib/demo-server');
async function main() {
  const demo = await startDemo({ httpPort: Number(process.env.TEST_HTTP_PORT || 34261), mongoPort: Number(process.env.TEST_MONGO_PORT || 37739),
    admin: { email: 'admin@example.test', name: 'Demo administrator', password: 'Browser fixture password 2026!' } });
  console.log(`Isolated browser fixture ready at ${demo.url}`);
  let stopping = false;
  const stop = async () => { if (stopping) return; stopping = true; await demo.stop(); };
  process.once('SIGTERM', stop); process.once('SIGINT', stop);
}
main().catch(error => { console.error('Browser fixture could not start:', error.message); process.exitCode = 1; });
