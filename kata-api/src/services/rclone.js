'use strict';

const config = require('../config');
const { execCommand } = require('./exec');

async function syncGDrive() {
  if (!config.rcloneRemote || !config.rclonePath) {
    throw new Error('KATA_RCLONE_REMOTE or KATA_RCLONE_PATH is not set');
  }
  const src = `${config.rcloneRemote}:${config.rclonePath}`;
  const dest = config.videosDir;

  const args = [
    'sync',
    src,
    dest,
    '--progress',
    '--transfers',
    '2',
    '--checkers',
    '4',
    '--log-file',
    `${config.logsDir}/rclone.log`
  ];

  await execCommand('rclone', args);
  return { ok: true };
}

module.exports = { syncGDrive };