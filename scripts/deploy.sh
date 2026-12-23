#!/usr/bin/env bash
set -euo pipefail

INCOMING=/srv/terra-brain/incoming
LIVE=/srv/terra-brain
# Created by hand on the server, never in git.
SECRETS=(mosquitto.passwd server.env postgres.env)

cleanup() {
  rm -rf "$INCOMING"
}
trap cleanup EXIT

for secret in "${SECRETS[@]}"; do
  if [[ ! -f "$LIVE/secrets/$secret" ]]; then
    echo "Missing $LIVE/secrets/$secret. It is created by hand on the server, see docs/deployment.md." >&2
    exit 1
  fi
done

# --project-directory: relative paths (./secrets) point at the live folder, where the secrets are.
docker compose --project-directory "$LIVE" -f "$INCOMING/docker-compose-production.yml" config --quiet

mkdir -p "$LIVE/mosquitto/production" "$LIVE/server" "$LIVE/packages" "$LIVE/web"
rsync -a --inplace "$INCOMING/docker-compose-production.yml" "$LIVE/docker-compose-production.yml"
rsync -a --inplace --delete "$INCOMING/mosquitto/production/" "$LIVE/mosquitto/production/"
# The pnpm workspace the server image is built from (context: the live folder).
rsync -a "$INCOMING/package.json" "$INCOMING/pnpm-lock.yaml" "$INCOMING/pnpm-workspace.yaml" "$LIVE/"
rsync -a --delete "$INCOMING/server/" "$LIVE/server/"
rsync -a --delete "$INCOMING/packages/" "$LIVE/packages/"
rsync -a --delete "$INCOMING/web/" "$LIVE/web/"

cd "$LIVE"
compose=(docker compose -f docker-compose-production.yml)

# Build first: if a build fails, the running containers stay as they are.
"${compose[@]}" build server web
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

# The server answers only after its migrations ran and it reached the broker.
# 401 from /api/auth/me means it's up (nobody is signed in here).
for _ in {1..30}; do
  if "${compose[@]}" exec -T server node -e "fetch('http://localhost:3000/api/auth/me').then((r) => process.exit(r.status === 401 ? 0 : 1), () => process.exit(1))" 2>/dev/null; then
    echo "terra-brain deployed"
    exit 0
  fi
  sleep 2
done
"${compose[@]}" logs --tail 50 server
echo "The server did not start within 60 s" >&2
exit 1
