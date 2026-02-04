'use strict';

const operations = require('../services/operations');
const playlist = require('../services/playlist');

async function buildMain(req, res, next) {
  try {
    const id = await operations.create('playlist_build');
    operations.runInBackground(id, async () => playlist.buildMainPlaylist());
    res.json({ ok: true, operationId: id });
  } catch (err) {
    next(err);
  }
}

module.exports = { buildMain };