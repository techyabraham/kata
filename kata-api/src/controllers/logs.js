'use strict';

const systemd = require('../services/systemd');

async function streamLogs(req, res, next) {
  try {
    const lines = req.query.lines ? parseInt(req.query.lines, 10) : undefined;
    const data = await systemd.logs(lines);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { streamLogs };