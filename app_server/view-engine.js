'use strict';
// Small Express adapter around maintained Handlebars. Only repository-owned
// view files are compiled; user content is passed as data and escaped normally.
const fs = require('node:fs');
const path = require('node:path');
const Handlebars = require('handlebars');
function createViewEngine(directory) {
  const engine = Handlebars.create();
  engine.registerHelper('money', amount => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount)));
  engine.registerHelper('date', value => new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value)));
  for (const name of fs.readdirSync(path.join(directory, 'partials'))) {
    if (name.endsWith('.hbs')) engine.registerPartial(name.slice(0, -4), fs.readFileSync(path.join(directory, 'partials', name), 'utf8'));
  }
  const layout = engine.compile(fs.readFileSync(path.join(directory, 'layout.hbs'), 'utf8'));
  const cache = new Map();
  return (filename, options, callback) => {
    try {
      const resolved = path.resolve(filename);
      if (!resolved.startsWith(path.resolve(directory) + path.sep) || !resolved.endsWith('.hbs')) throw new Error('Unsupported view path.');
      if (!cache.has(resolved)) cache.set(resolved, engine.compile(fs.readFileSync(resolved, 'utf8')));
      const body = cache.get(resolved)(options, { allowProtoMethodsByDefault: false, allowProtoPropertiesByDefault: false });
      callback(null, layout({ ...options, body }, { allowProtoMethodsByDefault: false, allowProtoPropertiesByDefault: false }));
    } catch (error) { callback(error); }
  };
}
module.exports = { createViewEngine };
