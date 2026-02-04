'use strict';

const fs = require('fs');
const path = require('path');
const config = require('../config');

const VIDEO_EXTS = new Set(['.mp4', '.mkv', '.mov', '.m4v', '.webm']);

async function listVideos() {
  if (!fs.existsSync(config.videosDir)) return [];
  const entries = fs.readdirSync(config.videosDir, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile())
    .filter((e) => VIDEO_EXTS.has(path.extname(e.name).toLowerCase()))
    .map((e) => {
      const full = path.join(config.videosDir, e.name);
      const stat = fs.statSync(full);
      return { name: e.name, size: stat.size, mtime: stat.mtime.toISOString() };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

module.exports = { listVideos };