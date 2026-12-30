'use strict';
require('dotenv').config({ quiet: true });
const { configuration } = require('../app_api/config');
const { connect } = require('../app_api/database/connect');
const { createApp } = require('../app');
async function start() {
  const config = configuration();
  let database;
  try { database = await connect(config.databaseUri); }
  catch { throw new Error('Cannot connect to MongoDB. Start the database and verify MONGODB_URI.'); }
  const app = createApp({ ...database, config });
  const server = app.listen(config.port, config.host, () => console.log(`Travlr running at http://${config.host}:${config.port}; admin at /admin/`));
  server.on('error', async () => { console.error('Cannot start the HTTP listener. Check HOST and PORT.'); await database.connection.close(); process.exitCode = 1; });
  let closing = false;
  const shutdown = () => {
    if (closing) return;
    closing = true;
    const timeout = setTimeout(() => process.exit(1), 10000); timeout.unref();
    server.close(async () => {
      await database.connection.close(); clearTimeout(timeout);
    });
  };
  process.once('SIGINT', shutdown); process.once('SIGTERM', shutdown);
}
start().catch(error => { console.error(error.message); process.exitCode = 1; });
