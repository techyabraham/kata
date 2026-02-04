'use strict';

const fs = require('fs');
const path = require('path');
const config = require('../config');

const VIDEO_EXTS = new Set(['.mp4', '.mkv', '.mov', '.m4v', '.webm']);

function normalizePath(p) {
  if (p.startsWith('/')) return p;
  return p.replace(/\\/g, '/');
}

async function buildMainPlaylist() {
  if (!fs.existsSync(config.videosDir)) {
    throw new Error(`Videos directory missing: ${config.videosDir}`);
  }
  if (!fs.existsSync(config.playlistDir)) {
    fs.mkdirSync(config.playlistDir, { recursive: true });
  }

  const entries = fs.readdirSync(config.videosDir, { withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile())
    .map((e) => e.name)
    .filter((name) => VIDEO_EXTS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, 'en'));

  const lines = ['ffconcat version 1.0'];
  for (const file of files) {
    const full = normalizePath(path.join(config.videosDir, file));
    const escaped = full.replace(/'/g, "\\'");
    lines.push(`file '${escaped}'`);
  }

  const outPath = path.join(config.playlistDir, 'playlist.txt');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf-8');

  return { playlistPath: outPath, count: files.length };
}

module.exports = { buildMainPlaylist };