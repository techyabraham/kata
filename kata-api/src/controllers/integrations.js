'use strict';

const operations = require('../services/operations');
const rclone = require('../services/rclone');

async function sync(req, res, next) {
  try {
    const id = await operations.create('gdrive_sync');
    operations.runInBackground(id, async () => rclone.syncGDrive());
    res.json({ ok: true, operationId: id });
  } catch (err) {
    next(err);
  }
}

module.exports = { sync };