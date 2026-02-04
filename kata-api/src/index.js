'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const config = require('./config');
const db = require('./db');
const auth = require('./middleware/auth');
const errorHandler = require('./middleware/error');

const healthRoutes = require('./routes/health');
const streamRoutes = require('./routes/stream');
const playlistRoutes = require('./routes/playlists');
const videoRoutes = require('./routes/videos');
const integrationRoutes = require('./routes/integrations');
const logRoutes = require('./routes/logs');
const operationRoutes = require('./routes/operations');

async function start() {
  await db.init();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.use('/', express.static(path.join(__dirname, '..', 'public')));

  app.use('/api/v1', auth);
  app.use('/api/v1', healthRoutes);
  app.use('/api/v1/stream', streamRoutes);
  app.use('/api/v1/playlists', playlistRoutes);
  app.use('/api/v1/videos', videoRoutes);
  app.use('/api/v1/integrations', integrationRoutes);
  app.use('/api/v1/logs', logRoutes);
  app.use('/api/v1/operations', operationRoutes);

  app.use(errorHandler);

  app.listen(config.port, () => {
    console.log(`[kata-api] listening on :${config.port}`);
  });
}

start().catch((err) => {
  console.error('[kata-api] failed to start', err);
  process.exit(1);
});