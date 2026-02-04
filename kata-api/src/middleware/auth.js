'use strict';

const config = require('../config');

function getToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/kata_token=([^;]+)/);
  if (match) return match[1];
  if (req.headers['x-kata-token']) return req.headers['x-kata-token'];
  return '';
}

function auth(req, res, next) {
  const token = getToken(req);
  if (!token || token !== config.adminToken) {
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }
  return next();
}

module.exports = auth;