'use strict';

const config = require('../config');
const { execCommand } = require('./exec');

async function isActive() {
  if (!config.systemdEnabled) return { active: false, note: 'systemd disabled' };
  const { stdout } = await execCommand('systemctl', ['is-active', 'kata-stream']);
  return { active: stdout.trim() === 'active' };
}

async function isEnabled() {
  if (!config.systemdEnabled) return { enabled: false, note: 'systemd disabled' };
  const { stdout } = await execCommand('systemctl', ['is-enabled', 'kata-stream']);
  return { enabled: stdout.trim() === 'enabled' };
}

async function show() {
  if (!config.systemdEnabled) return { activeState: 'inactive', subState: 'dead', note: 'systemd disabled' };
  const { stdout } = await execCommand('systemctl', [
    'show',
    'kata-stream',
    '-p',
    'ActiveState,SubState,ExecMainPID,ExecMainStartTimestamp'
  ]);
  const out = {};
  stdout.split('\n').filter(Boolean).forEach((line) => {
    const idx = line.indexOf('=');
    if (idx > 0) out[line.slice(0, idx)] = line.slice(idx + 1);
  });
  return {
    activeState: out.ActiveState || 'unknown',
    subState: out.SubState || 'unknown',
    execMainPid: out.ExecMainPID || '0',
    execMainStartTimestamp: out.ExecMainStartTimestamp || ''
  };
}

async function start() {
  if (!config.systemdEnabled) return { ok: false, note: 'systemd disabled' };
  await execCommand('systemctl', ['start', 'kata-stream']);
  return { ok: true };
}

async function stop() {
  if (!config.systemdEnabled) return { ok: false, note: 'systemd disabled' };
  await execCommand('systemctl', ['stop', 'kata-stream']);
  return { ok: true };
}

async function restart() {
  if (!config.systemdEnabled) return { ok: false, note: 'systemd disabled' };
  await execCommand('systemctl', ['restart', 'kata-stream']);
  return { ok: true };
}

async function logs(lines) {
  if (!config.systemdEnabled) return { lines: [], note: 'systemd disabled' };
  const count = lines || config.journalLines;
  const { stdout } = await execCommand('journalctl', ['-u', 'kata-stream', '-n', String(count), '--no-pager']);
  return { raw: stdout };
}

module.exports = { isActive, isEnabled, show, start, stop, restart, logs };