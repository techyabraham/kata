'use strict';

const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db');

function now() {
  return new Date().toISOString();
}

async function create(type) {
  const db = getDb();
  const id = uuidv4();
  await db.run(
    'INSERT INTO operations (id, type, status, created_at) VALUES (?, ?, ?, ?)',
    id,
    type,
    'queued',
    now()
  );
  return id;
}

async function get(id) {
  const db = getDb();
  return db.get('SELECT * FROM operations WHERE id = ?', id);
}

async function list(limit = 50) {
  const db = getDb();
  return db.all('SELECT * FROM operations ORDER BY created_at DESC LIMIT ?', limit);
}

function runInBackground(id, fn) {
  setImmediate(async () => {
    const db = getDb();
    await db.run('UPDATE operations SET status = ?, started_at = ? WHERE id = ?', 'running', now(), id);
    try {
      const result = await fn();
      await db.run(
        'UPDATE operations SET status = ?, finished_at = ?, result_json = ? WHERE id = ?',
        'success',
        now(),
        result ? JSON.stringify(result) : null,
        id
      );
    } catch (err) {
      await db.run(
        'UPDATE operations SET status = ?, finished_at = ?, message = ? WHERE id = ?',
        'failed',
        now(),
        err.message || 'unknown error',
        id
      );
    }
  });
}

module.exports = { create, get, list, runInBackground };