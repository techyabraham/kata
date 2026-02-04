# Kata - Private Cloud YouTube Streaming Engine

Kata is a single-admin streaming backend that runs 24/7 on a private server. FFmpeg is managed by systemd. The API only issues systemctl commands and never keeps FFmpeg alive itself.

## Layout

- /kata
  - videos/      (source library)
  - playlist/    (FFmpeg concat playlist)
  - logs/        (rclone + service logs)
  - config/      (profiles, stream env)
  - engine/      (FFmpeg runner + stream key tools)
- /kata-api
  - src/         (Node/Express API)
  - public/      (static admin UI)
  - systemd/     (service templates)

## Ubuntu 22.04 setup (Oracle Cloud Free Tier)

1) Install system packages

```bash
sudo apt update
sudo apt install -y ffmpeg rclone openssl python3
```

2) Install Node.js LTS

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

3) Create a dedicated user and folders

```bash
sudo useradd -r -m -d /kata -s /usr/sbin/nologin kata
sudo mkdir -p /kata /kata-api
sudo chown -R kata:kata /kata /kata-api
```

4) Copy the repo directories to the server

- Copy `C:\src\kata\kata` to `/kata`
- Copy `C:\src\kata\kata-api` to `/kata-api`

5) Make engine scripts executable

```bash
sudo chmod +x /kata/engine/*.sh
```

6) Install API dependencies

```bash
cd /kata-api
npm install --production
```

7) Configure API environment

```bash
cd /kata-api
cp .env.example .env
# edit .env to set KATA_ADMIN_TOKEN, DB path, rclone settings, etc.
```

8) Configure stream environment

```bash
cd /kata/config
cp kata-stream.env.example kata-stream.env
# edit kata-stream.env to set KATA_PROFILE, KATA_STREAM_KEY_SECRET
```

9) Set YouTube stream key (encrypted)

```bash
sudo -u kata -H KATA_STREAM_KEY_SECRET=your-secret /kata/engine/set-stream-key.sh YOUR_STREAM_KEY
```

10) Build initial playlist

- Put videos in `/kata/videos`
- Build via API:

```bash
curl -X POST http://127.0.0.1:8080/api/v1/playlists/main/build \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

11) Install systemd units

```bash
sudo cp /kata-api/systemd/kata-stream.service /etc/systemd/system/kata-stream.service
sudo cp /kata-api/systemd/kata-api.service /etc/systemd/system/kata-api.service
sudo systemctl daemon-reload
sudo systemctl enable kata-stream
sudo systemctl enable kata-api
sudo systemctl start kata-stream
sudo systemctl start kata-api
```

12) Verify

```bash
sudo systemctl status kata-stream --no-pager
sudo systemctl status kata-api --no-pager
journalctl -u kata-stream -n 50 --no-pager
```

## One-shot Ubuntu setup script

If you want a single command installer (still requires env + stream key):

```bash
sudo bash /kata-api/../scripts/deploy-ubuntu.sh
```

## Readiness check

```bash
sudo bash /kata-api/../scripts/check-readiness.sh
```

## Admin UI

- Open the server URL in a browser
- Enter `KATA_ADMIN_TOKEN`
- Use the controls for start/stop/restart, playlist builds, and logs

## rclone setup (Google Drive)

1) Run rclone config to create a remote

```bash
rclone config
```

2) Set `KATA_RCLONE_REMOTE` and `KATA_RCLONE_PATH` in `/kata-api/.env`

3) Trigger a sync via API or UI

## Windows dev notes

- This repo is scaffolded on Windows but targets Ubuntu.
- In Windows, set `KATA_SYSTEMD=0` in `.env` to disable systemctl calls.
- Use Windows paths in `.env` if running locally, e.g.:

```text
KATA_DB_PATH=C:\src\kata\kata-api\data\kata.db
KATA_ROOT=C:\src\kata\kata
KATA_VIDEOS_DIR=C:\src\kata\kata\videos
KATA_PLAYLIST_DIR=C:\src\kata\kata\playlist
KATA_LOGS_DIR=C:\src\kata\kata\logs
KATA_CONFIG_DIR=C:\src\kata\kata\config
KATA_ENGINE_DIR=C:\src\kata\kata\engine
```

## Notes

- The stream runs entirely under systemd. The API does not keep FFmpeg alive.
- Playlist generation is deterministic and alphabetic by filename.
- The concat file uses absolute paths. Avoid single quotes in filenames.
