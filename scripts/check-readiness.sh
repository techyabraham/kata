#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${KATA_ROOT:-/kata}"
API_DIR="${KATA_API_DIR:-/kata-api}"

fail=0

check_cmd() {
  local cmd="$1"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "MISSING: $cmd"
    fail=1
  else
    echo "OK: $cmd"
  fi
}

check_file() {
  local file="$1"
  if [[ ! -f "$file" ]]; then
    echo "MISSING: $file"
    fail=1
  else
    echo "OK: $file"
  fi
}

check_cmd ffmpeg
check_cmd rclone
check_cmd openssl
check_cmd python3
check_cmd node
check_cmd npm
check_cmd systemctl

check_file "$API_DIR/.env"
check_file "$ROOT_DIR/config/kata-stream.env"
check_file "$ROOT_DIR/config/ffmpeg-profiles.json"
check_file "$ROOT_DIR/config/active-profile.json"
check_file "$ROOT_DIR/engine/run-ffmpeg.sh"
check_file "$ROOT_DIR/engine/set-stream-key.sh"
check_file "$ROOT_DIR/playlist/playlist.txt"

if [[ -f "$ROOT_DIR/config/stream.key.enc" ]]; then
  echo "OK: $ROOT_DIR/config/stream.key.enc"
else
  echo "MISSING: $ROOT_DIR/config/stream.key.enc (set via set-stream-key.sh)"
  fail=1
fi

if [[ $fail -eq 0 ]]; then
  echo "Kata readiness check: PASS"
  exit 0
else
  echo "Kata readiness check: FAIL"
  exit 1
fi