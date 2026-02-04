'use strict';

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'server error';
  res.status(status).json({ ok: false, error: message });
  next();
}

module.exports = errorHandler;