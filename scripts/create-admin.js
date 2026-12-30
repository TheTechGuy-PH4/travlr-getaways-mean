'use strict';
require('dotenv').config({ quiet: true });
const { connect } = require('../app_api/database/connect');
const { configuration } = require('../app_api/config');
const { parse, registrationInput } = require('../app_api/validation');
const { hashPassword } = require('../app_api/services/passwords');
async function main() {
  const config = configuration();
  const input = parse(registrationInput, { email: process.env.ADMIN_EMAIL, name: process.env.ADMIN_NAME, password: process.env.ADMIN_PASSWORD });
  const database = await connect(config.databaseUri);
  try {
    const existing = await database.User.findOne({ email: input.email });
    if (existing && !process.argv.includes('--reset')) {
      console.log('That account already exists; no changes made. Use --reset only when you intend to replace its password and grant administrator access.');
      return;
    }
    const values = { ...input, role: 'admin', passwordHash: await hashPassword(input.password) };
    delete values.password;
    await database.User.findOneAndUpdate({ email: input.email }, { $set: values }, { upsert: true, runValidators: true, returnDocument: 'after' });
    console.log('Local administrator provisioned. Credentials remain in your ignored .env.');
  } finally { await database.connection.close(); }
}
main().catch(() => { console.error('Administrator setup failed. Verify the database and ADMIN_EMAIL, ADMIN_NAME, and ADMIN_PASSWORD settings.'); process.exitCode = 1; });
