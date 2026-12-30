'use strict';
require('dotenv').config({ quiet: true });
const { connect } = require('../app_api/database/connect');
const { configuration } = require('../app_api/config');
const { parse, tripInput } = require('../app_api/validation');
const samples = require('../data/trips.json');
async function seed(Trip) {
  const checked = samples.map(item => parse(tripInput, item));
  return Trip.bulkWrite(checked.map(trip => ({ updateOne: { filter: { code: trip.code }, update: { $setOnInsert: trip }, upsert: true } })), { timestamps: false });
}
async function main() {
  const database = await connect(configuration().databaseUri);
  try { await seed(database.Trip); console.log('Sample trips inserted when absent. Existing records were not overwritten or deleted.'); }
  finally { await database.connection.close(); }
}
if (require.main === module) main().catch(() => { console.error('Seeding failed. Verify MongoDB and the sample-trip data.'); process.exitCode = 1; });
module.exports = { seed };
