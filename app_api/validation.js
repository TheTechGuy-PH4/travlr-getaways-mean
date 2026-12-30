'use strict';
const { z } = require('zod');
const { problem } = require('./errors');
const code = z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9_-]{2,31}$/);
const text = (max) => z.string().trim().min(1).max(max);
const money = z.union([z.string().trim().regex(/^\d{1,7}(\.\d{1,2})?$/), z.number()])
  .transform(Number).refine(n => Number.isFinite(n) && n >= 0 && n <= 1000000 && Math.abs(n * 100 - Math.round(n * 100)) < 0.00001, 'Use a nonnegative amount with at most two decimal places.')
  .transform(n => n.toFixed(2));
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z)?$/)
  .refine(s => Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s.slice(0, 10), 'Use a valid calendar date.')
  .transform(s => new Date(s));
const tripInput = z.object({
  code, name: text(100), length: text(80), start: date, resort: text(120), perPerson: money,
  image: text(80).regex(/^[A-Za-z0-9][A-Za-z0-9_.-]*\.(jpg|png)$/), description: text(3000)
}).strict();
const email = z.string().trim().toLowerCase().email().max(254);
const loginInput = z.object({ email, password: z.string().min(1).max(128) }).strict();
const registrationInput = z.object({ email, name: text(80), password: z.string().min(12).max(128) }).strict();
function parse(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map(issue => issue.path.join('.') || 'body'))];
    throw problem(400, 'VALIDATION', 'Check the supplied fields and try again.', fields);
  }
  return result.data;
}
module.exports = { code, tripInput, loginInput, registrationInput, parse };
