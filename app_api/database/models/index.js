'use strict';
const { Schema } = require('mongoose');
function models(connection) {
  const tripSchema = new Schema({
    code: { type: String, required: true, unique: true }, name: { type: String, required: true },
    length: { type: String, required: true }, start: { type: Date, required: true },
    resort: { type: String, required: true }, perPerson: { type: String, required: true },
    image: { type: String, required: true }, description: { type: String, required: true }
  }, { timestamps: true, strict: 'throw', versionKey: false });
  const userSchema = new Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true }, role: { type: String, enum: ['admin', 'traveler'], default: 'traveler' },
    passwordHash: { type: String, required: true, select: false }
  }, { timestamps: true, versionKey: false });
  return {
    Trip: connection.models.Trip || connection.model('Trip', tripSchema, 'trips'),
    User: connection.models.User || connection.model('User', userSchema, 'users')
  };
}
module.exports = { models };
