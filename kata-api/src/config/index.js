'use strict';

const path = require('path');

const ROOT = process.env.KATA_ROOT || '/kata';

function envBool(value, fallback) {
  if (value === undefined) return fallback;
  return value === '1' || value === 'true' || value === 'yes';
}

const config = {
  env: process.env.NODE_ENV || 'production',
  port: parseInt(process.env.KATA_API_PORT || '8080', 10),
  adminToken: process.env.KATA_ADMIN_TOKEN || 'change-me',
  systemdEnabled: envBool(process.env.KATA_SYSTEMD, true),
  execTimeoutMs: parseInt(process.env.KATA_EXEC_TIMEOUT_MS || '15000', 10),
  rootDir: ROOT,
  videosDir: process.env.KATA_VIDEOS_DIR || path.posix.join(ROOT, 'videos'),
  playlistDir: process.env.KATA_PLAYLIST_DIR || path.posix.join(ROOT, 'playlist'),
  logsDir: process.env.KATA_LOGS_DIR || path.posix.join(ROOT, 'logs'),
  configDir: process.env.KATA_CONFIG_DIR || path.posix.join(ROOT, 'config'),
  engineDir: process.env.KATA_ENGINE_DIR || path.posix.join(ROOT, 'engine'),
  dbPath: process.env.KATA_DB_PATH || path.join(__dirname, '..', '..', 'data', 'kata.db'),
  rcloneRemote: process.env.KATA_RCLONE_REMOTE || '',
  rclonePath: process.env.KATA_RCLONE_PATH || '',
  journalLines: parseInt(process.env.KATA_JOURNAL_LINES || '200', 10)
};

module.exports = config;