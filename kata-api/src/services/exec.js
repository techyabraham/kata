'use strict';

const { execFile } = require('child_process');
const config = require('../config');

function execCommand(file, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = execFile(file, args, { timeout: config.execTimeoutMs, ...options }, (err, stdout, stderr) => {
      if (err) {
        err.stdout = stdout;
        err.stderr = stderr;
        return reject(err);
      }
      resolve({ stdout, stderr });
    });

    if (child.stdin) child.stdin.end();
  });
}

module.exports = { execCommand };