#!/usr/bin/env bash
set -euo pipefail

INCOMING=/srv/terra-brain/incoming
LIVE=/srv/terra-brain
PASSWORD_FILE="$LIVE/secrets/mosquitto.passwd"

cleanup() {
  rm -rf "$INCOMING"
}
trap cleanup EXIT

if [[ ! -f "$PASSWORD_FILE" ]]; then
  echo "Missing $PASSWORD_FILE. It is created by hand on the server, see docs/deployment.md." >&2
  exit 1
fi

docker compose -f "$INCOMING/docker-compose-production.yml" config --quiet

mkdir -p "$LIVE/mosquitto/production"
rsync -a --inplace "$INCOMING/docker-compose-production.yml" "$LIVE/docker-compose-production.yml"
rsync -a --inplace --delete "$INCOMING/mosquitto/production/" "$LIVE/mosquitto/production/"

cd "$LIVE"
compose=(docker compose -f docker-compose-production.yml)

"${compose[@]}" up -d --remove-orphans
# Mosquitto reads its config only when it starts, and `up -d` doesn't restart a container
# when only a mounted file changed. The board reconnects by itself within seconds.
"${compose[@]}" restart mosquitto

sleep 3
if [[ -z "$("${compose[@]}" ps --status running --quiet mosquitto)" ]]; then
  "${compose[@]}" logs --tail 30 mosquitto
  echo "Mosquitto is not running" >&2
  exit 1
fi
echo "terra-brain deployed"
