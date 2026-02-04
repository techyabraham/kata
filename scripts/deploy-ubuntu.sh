#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${KATA_ROOT:-/kata}"
API_DIR="${KATA_API_DIR:-/kata-api}"

if [[ $EUID -ne 0 ]]; then
  echo "Run as root for package install and systemd setup." >&2
  exit 1
fi

apt update
apt install -y ffmpeg rclone openssl python3 curl

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
  apt install -y nodejs
fi

id kata >/dev/null 2>&1 || useradd -r -m -d /kata -s /usr/sbin/nologin kata
mkdir -p "$ROOT_DIR" "$API_DIR"
chown -R kata:kata "$ROOT_DIR" "$API_DIR"

chmod +x "$ROOT_DIR"/engine/*.sh || true

if [[ -f "$API_DIR/package.json" ]]; then
  (cd "$API_DIR" && npm install --production)
fi

echo "Install complete. Copy env files, set stream key, and enable systemd services."