'use strict';
const mongoose = require('mongoose');
const { models } = require('./models');
async function connect(uri) {
  const connection = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 10 }).asPromise();
  try {
    const registered = models(connection);
    await Promise.all([registered.Trip.init(), registered.User.init()]);
    return { connection, ...registered };
  } catch (error) { await connection.close(); throw error; }
}
module.exports = { connect };
