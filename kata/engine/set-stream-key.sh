#!/usr/bin/env bash
set -euo pipefail

CONFIG_DIR="${KATA_CONFIG_DIR:-/kata/config}"
STREAM_KEY_FILE="$CONFIG_DIR/stream.key.enc"

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 <youtube_stream_key>" >&2
  exit 1
fi

if [[ -z "${KATA_STREAM_KEY_SECRET:-}" ]]; then
  echo "KATA_STREAM_KEY_SECRET not set" >&2
  exit 1
fi

KEY="$1"

printf "%s" "$KEY" | openssl enc -aes-256-cbc -pbkdf2 -pass env:KATA_STREAM_KEY_SECRET -out "$STREAM_KEY_FILE"
chmod 600 "$STREAM_KEY_FILE"

echo "Encrypted stream key written to $STREAM_KEY_FILE"