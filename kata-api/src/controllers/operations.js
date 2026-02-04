'use strict';

const operations = require('../services/operations');

async function get(req, res, next) {
  try {
    const item = await operations.get(req.params.id);
    if (!item) return res.status(404).json({ ok: false, error: 'not found' });
    res.json({ ok: true, item });
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 50;
    const items = await operations.list(limit);
    res.json({ ok: true, items });
  } catch (err) {
    next(err);
  }
}

module.exports = { get, list };