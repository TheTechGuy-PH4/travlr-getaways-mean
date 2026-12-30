'use strict';
function problem(status, code, message, fields) {
  return Object.assign(new Error(message), { status, code, fields });
}
function errorResponse(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let code = error.code || 'INTERNAL_ERROR';
  let message = error.message;
  let fields = error.fields;
  if (error.code === 11000) { status = 409; code = 'DUPLICATE'; message = 'A record with that identifier already exists.'; }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    status = 400; code = 'VALIDATION'; message = 'The record contains invalid values.';
  }
  if (error.type === 'entity.parse.failed') { status = 400; code = 'INVALID_JSON'; message = 'Request body must be valid JSON.'; }
  if (error.type === 'entity.too.large') { status = 413; code = 'BODY_TOO_LARGE'; message = 'Request body exceeds the size limit.'; }
  if (!Number.isInteger(status) || status < 400 || status > 599) status = 500;
  if (status >= 500) { code = 'INTERNAL_ERROR'; message = 'The request could not be completed.'; fields = undefined; }
  if (req.originalUrl === '/api' || req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({ error: { code, message, ...(fields ? { fields } : {}) } });
  }
  return res.status(status).render('error', { title: 'Request unavailable', message, status });
}
module.exports = { problem, errorResponse };
