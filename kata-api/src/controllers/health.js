'use strict';

const systemd = require('../services/systemd');

async function health(req, res, next) {
  try {
    res.json({ ok: true, time: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
}

async function status(req, res, next) {
  try {
    const active = await systemd.isActive();
    const enabled = await systemd.isEnabled();
    const show = await systemd.show();
    res.json({ ok: true, stream: { active, enabled, show } });
  } catch (err) {
    next(err);
  }
}

module.exports = { health, status };