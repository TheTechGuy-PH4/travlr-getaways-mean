'use strict';
const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const { createViewEngine } = require('./app_server/view-engine');
const helmet = require('helmet');
const cors = require('cors');
const { apiRouter } = require('./app_api/routes');
const { tripService } = require('./app_api/services/trips');
const { problem, errorResponse } = require('./app_api/errors');
function createApp({ connection, Trip, User, config }) {
  const app = express();
  const trips = tripService(Trip);
  app.disable('x-powered-by');
  app.set('view engine', 'hbs');
  app.set('views', path.join(__dirname, 'app_server/views'));
  app.engine('hbs', createViewEngine(path.join(__dirname, 'app_server/views')));
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null, frameAncestors: ["'none'"], styleSrc: ["'self'", "'unsafe-inline'"] } } }));
  app.use(express.json({ limit: '32kb' }));
  app.use(express.urlencoded({ extended: false, limit: '32kb' }));
  app.use('/api', cors({
    origin: (origin, callback) => callback(origin && !config.allowedOrigins.includes(origin) ? problem(403, 'ORIGIN_DENIED', 'Origin is not allowed.') : null, true),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'], maxAge: 600
  }));
  app.get('/health', (req, res) => {
    const ready = connection.readyState === 1;
    res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'unavailable' });
  });
  app.use('/api', apiRouter({ User, trips, config }));
  app.get('/', async (req, res) => res.render('home', { title: 'Travlr Getaways', trips: (await trips.list()).slice(0, 3) }));
  app.get('/travel', async (req, res) => res.render('travel', { title: 'Explore getaways | Travlr', trips: await trips.list(req.query.q || ''), query: req.query.q || '' }));
  app.get('/travel/:tripCode', async (req, res) => res.render('trip', { title: 'Sample getaway | Travlr', trip: await trips.find(req.params.tripCode) }));
  app.use(express.static(path.join(__dirname, 'public'), { index: false }));
  const adminDirectory = path.join(__dirname, 'app_admin/dist/travlr-admin/browser');
  app.use('/admin', express.static(adminDirectory, { index: false }));
  app.get(/^\/admin(?:\/.*)?$/, (req, res) => {
    const entry = path.join(adminDirectory, 'index.html');
    if (!fs.existsSync(entry)) throw problem(503, 'ADMIN_NOT_BUILT', 'The administration app has not been built. Follow the repository build instructions.');
    res.set('Cache-Control', 'no-store').sendFile(entry);
  });
  app.use((req, res, next) => next(problem(404, 'NOT_FOUND', 'That page could not be found.')));
  app.use(errorResponse);
  return app;
}
module.exports = { createApp };
