'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { parse, code, tripInput } = require('../validation');
const { problem } = require('../errors');
const images = new Set(fs.readdirSync(path.join(__dirname, '../../public/images')).filter(name => /\.(jpg|png)$/.test(name)));
const serializeTrip = trip => ({
  code: trip.code, name: trip.name, length: trip.length, start: new Date(trip.start).toISOString(),
  resort: trip.resort, perPerson: trip.perPerson, image: trip.image, description: trip.description
});
function tripService(Trip) {
  function checked(input) {
    const data = parse(tripInput, input);
    if (!images.has(data.image)) throw problem(400, 'VALIDATION', 'Select an image supplied with the application.', ['image']);
    return data;
  }
  return {
    async list(query = '') {
      if (typeof query !== 'string' || query.length > 100) throw problem(400, 'VALIDATION', 'Search must be a short text value.');
      const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const filter = escaped ? { $or: [{ name: new RegExp(escaped, 'i') }, { resort: new RegExp(escaped, 'i') }] } : {};
      return (await Trip.find(filter).sort({ code: 1 }).limit(100).lean()).map(serializeTrip);
    },
    async find(identifier) {
      const canonical = parse(code, identifier);
      const trip = await Trip.findOne({ code: canonical }).lean();
      if (!trip) throw problem(404, 'TRIP_NOT_FOUND', 'Trip not found.');
      return serializeTrip(trip);
    },
    async create(input) { return serializeTrip(await Trip.create(checked(input))); },
    async update(identifier, input) {
      const canonical = parse(code, identifier), data = checked(input);
      if (canonical !== data.code) throw problem(400, 'IMMUTABLE_CODE', 'Trip codes cannot be changed during an edit.');
      const trip = await Trip.findOneAndUpdate({ code: canonical }, { $set: data }, { returnDocument: 'after', runValidators: true }).lean();
      if (!trip) throw problem(404, 'TRIP_NOT_FOUND', 'Trip not found.');
      return serializeTrip(trip);
    },
    async remove(identifier) {
      const canonical = parse(code, identifier);
      const trip = await Trip.findOneAndDelete({ code: canonical });
      if (!trip) throw problem(404, 'TRIP_NOT_FOUND', 'Trip not found.');
    }
  };
}
module.exports = { tripService, serializeTrip };
