#!/usr/bin/env bash
set -euo pipefail

CONFIG_DIR="${KATA_CONFIG_DIR:-/kata/config}"
STREAM_KEY_FILE="$CONFIG_DIR/stream.key.enc"

if [[ -f "$STREAM_KEY_FILE" ]]; then
  shred -u "$STREAM_KEY_FILE"
  echo "Removed $STREAM_KEY_FILE"
else
  echo "No stream key file found"
fi