'use strict';

const videos = require('../services/videos');

async function list(req, res, next) {
  try {
    const items = await videos.listVideos();
    res.json({ ok: true, items });
  } catch (err) {
    next(err);
  }
}

module.exports = { list };