#!/usr/bin/env bash
set -euo pipefail

CONFIG_DIR="${KATA_CONFIG_DIR:-/kata/config}"
PLAYLIST_DIR="${KATA_PLAYLIST_DIR:-/kata/playlist}"
LOG_DIR="${KATA_LOGS_DIR:-/kata/logs}"
PROFILE_NAME="${KATA_PROFILE:-}"

PROFILES_JSON="$CONFIG_DIR/ffmpeg-profiles.json"
ACTIVE_PROFILE_JSON="$CONFIG_DIR/active-profile.json"
PLAYLIST_FILE="$PLAYLIST_DIR/playlist.txt"
STREAM_KEY_FILE="$CONFIG_DIR/stream.key.enc"
STREAM_KEY_SECRET="${KATA_STREAM_KEY_SECRET:-}"
RTMP_BASE="${KATA_RTMP_URL_BASE:-rtmp://a.rtmp.youtube.com/live2}"

if [[ -z "$PROFILE_NAME" && -f "$ACTIVE_PROFILE_JSON" ]]; then
  PROFILE_NAME=$(ACTIVE_PROFILE_JSON="$ACTIVE_PROFILE_JSON" python3 - <<'PY'
import json, os
path = os.environ.get("ACTIVE_PROFILE_JSON")
with open(path, "r", encoding="utf-8") as f:
    print(json.load(f).get("profile", ""))
PY
)
fi

if [[ -z "$PROFILE_NAME" ]]; then
  echo "KATA_PROFILE not set and no active-profile.json found" >&2
  exit 1
fi

if [[ ! -f "$PROFILES_JSON" ]]; then
  echo "Missing profiles JSON at $PROFILES_JSON" >&2
  exit 1
fi

if [[ ! -f "$PLAYLIST_FILE" ]]; then
  echo "Missing playlist at $PLAYLIST_FILE" >&2
  exit 1
fi

if [[ ! -f "$STREAM_KEY_FILE" ]]; then
  echo "Missing encrypted stream key at $STREAM_KEY_FILE" >&2
  exit 1
fi

if [[ -z "$STREAM_KEY_SECRET" ]]; then
  echo "KATA_STREAM_KEY_SECRET not set" >&2
  exit 1
fi

STREAM_KEY=$(openssl enc -d -aes-256-cbc -pbkdf2 -pass env:KATA_STREAM_KEY_SECRET -in "$STREAM_KEY_FILE")
RTMP_URL="$RTMP_BASE/$STREAM_KEY"

mapfile -t FFMPEG_ARGS < <(python3 - <<'PY'
import json,sys
profile_name = sys.argv[1]
profiles_path = sys.argv[2]
playlist = sys.argv[3]
rtmp = sys.argv[4]

with open(profiles_path,"r",encoding="utf-8") as f:
    data = json.load(f)

profiles = data.get("profiles",{})
if profile_name not in profiles:
    raise SystemExit(f"Unknown profile: {profile_name}")

p = profiles[profile_name]
args = ["-hide_banner","-loglevel","info","-re","-stream_loop","-1","-f","concat","-safe","0","-i",playlist]

if p.get("mode") == "copy":
    args += ["-c","copy"]
else:
    v = p.get("video",{})
    a = p.get("audio",{})
    vf = f"scale={v.get('scale','1280:720')},pad={v.get('pad','1280:720:(ow-iw)/2:(oh-ih)/2')}"
    args += ["-c:v",v.get("codec","libx264"),"-preset",v.get("preset","veryfast"),"-b:v",v.get("bitrate","3000k"),"-maxrate",v.get("maxrate","3000k"),"-bufsize",v.get("bufsize","6000k"),"-r",str(v.get("fps",30)),"-vf",vf,"-pix_fmt",v.get("pix_fmt","yuv420p")]
    if v.get("profile"):
        args += ["-profile:v",v.get("profile")]
    if v.get("level"):
        args += ["-level",str(v.get("level"))]
    if a:
        args += ["-c:a",a.get("codec","aac"),"-b:a",a.get("bitrate","128k"),"-ar",str(a.get("sample_rate",44100)),"-ac",str(a.get("channels",2))]

extra = p.get("extra",[])
if extra:
    args += extra

args += ["-f","flv",rtmp]

for item in args:
    print(item)
PY
"$PROFILE_NAME" "$PROFILES_JSON" "$PLAYLIST_FILE" "$RTMP_URL")

exec /usr/bin/ffmpeg "${FFMPEG_ARGS[@]}"
