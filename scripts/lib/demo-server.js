'use strict';
const { MongoMemoryServer } = require('mongodb-memory-server');
const { randomBytes } = require('node:crypto');
const { connect } = require('../../app_api/database/connect');
const { configuration } = require('../../app_api/config');
const { parse, registrationInput } = require('../../app_api/validation');
const { hashPassword } = require('../../app_api/services/passwords');
const { createApp } = require('../../app');
const { seed } = require('../seed');
async function startDemo({ httpPort = 3000, mongoPort = 37017, admin, secret = randomBytes(48).toString('base64url') }) {
  const credentials = parse(registrationInput, admin);
  const config = configuration({ PORT: String(httpPort), HOST: '127.0.0.1', JWT_SECRET: secret });
  const mongo = await MongoMemoryServer.create({ binary: { version: process.env.MONGOMS_VERSION || '8.3.16' }, instance: { port: mongoPort, ip: '127.0.0.1', dbName: 'travlr_demo', args: process.platform === 'win32' ? [] : ['--nounixsocket'] } });
  let database, server;
  try {
    database = await connect(mongo.getUri('travlr_demo'));
    await seed(database.Trip);
    await database.User.create({ name: credentials.name, email: credentials.email, role: 'admin', passwordHash: await hashPassword(credentials.password) });
    const app = createApp({ ...database, config });
    server = await new Promise((resolve, reject) => {
      const listener = app.listen(httpPort, '127.0.0.1', () => resolve(listener)); listener.once('error', reject);
    });
    return {
      url: `http://127.0.0.1:${httpPort}`,
      async stop() { await new Promise(resolve => server.close(resolve)); await database.connection.close(); await mongo.stop(); }
    };
  } catch (error) { if (server) server.close(); if (database) await database.connection.close(); await mongo.stop(); throw error; }
}
module.exports = { startDemo };
