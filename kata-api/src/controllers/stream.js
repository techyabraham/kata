'use strict';

const systemd = require('../services/systemd');
const operations = require('../services/operations');

async function start(req, res, next) {
  try {
    const id = await operations.create('stream_start');
    operations.runInBackground(id, async () => systemd.start());
    res.json({ ok: true, operationId: id });
  } catch (err) {
    next(err);
  }
}

async function stop(req, res, next) {
  try {
    const id = await operations.create('stream_stop');
    operations.runInBackground(id, async () => systemd.stop());
    res.json({ ok: true, operationId: id });
  } catch (err) {
    next(err);
  }
}

async function restart(req, res, next) {
  try {
    const id = await operations.create('stream_restart');
    operations.runInBackground(id, async () => systemd.restart());
    res.json({ ok: true, operationId: id });
  } catch (err) {
    next(err);
  }
}

async function state(req, res, next) {
  try {
    const active = await systemd.isActive();
    const show = await systemd.show();
    res.json({ ok: true, active, show });
  } catch (err) {
    next(err);
  }
}

module.exports = { start, stop, restart, state };