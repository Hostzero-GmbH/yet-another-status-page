#!/bin/bash
#
# Upgrade test: run the previous release against a fresh database, add data, then run the
# current build against the same database and check that the public pages still show it.
# This exercises the production migrations, which the E2E suite (dev mode) does not.
# It then restarts the build without test mode and checks that page drafts stay private,
# which the E2E suite cannot check either because it runs with open writes.
#
# Usage:
#   ./scripts/test-upgrade.sh [previous-image]
#
set -euo pipefail

PREVIOUS_IMAGE="${1:-ghcr.io/hostzero-gmbh/yet-another-status-page:v0.7.0}"
NEW_IMAGE="yasp-upgrade-test:local"
NET="yasp-upgrade-test"
PORT="${UPGRADE_TEST_PORT:-3917}"
URL="http://localhost:$PORT"
SECRET="$(openssl rand -hex 32)"

cleanup() {
  docker rm -f yasp-upgrade-app yasp-upgrade-db >/dev/null 2>&1 || true
  docker network rm "$NET" >/dev/null 2>&1 || true
}
trap cleanup EXIT
cleanup

start_app() {
  docker rm -f yasp-upgrade-app >/dev/null 2>&1 || true
  docker run -d --name yasp-upgrade-app --network "$NET" -p "127.0.0.1:$PORT:3000" \
    -e DATABASE_URI=postgresql://postgres:postgres@yasp-upgrade-db:5432/status \
    -e PAYLOAD_SECRET="$SECRET" -e SERVER_URL="$URL" -e PAYLOAD_PUBLIC_ALLOW_WRITES="${2:-true}" \
    "$1" >/dev/null
  for _ in $(seq 1 60); do
    if curl -sf "$URL/api/health" >/dev/null 2>&1; then return 0; fi
    sleep 2
  done
  echo "❌ $1 did not become healthy"; docker logs yasp-upgrade-app | tail -40; exit 1
}

post() { curl -sf -X POST -H 'Content-Type: application/json' "$URL/api/$1" -d "$2" >/dev/null; }
short_id() { curl -sf "$URL/api/$1?limit=1&depth=0" | sed -E 's/.*"shortId":"([^"]+)".*/\1/'; }
expect() { # expect <path> <text>
  local body
  body="$(curl -sfL "$URL$1")"
  if [[ "$body" != *"$2"* ]]; then echo "❌ $1 does not contain \"$2\""; exit 1; fi
  echo "  ✓ $1 shows \"$2\""
}

echo "🐳 Building the current image..."
docker build -q -t "$NEW_IMAGE" . >/dev/null

docker network create "$NET" >/dev/null
docker run -d --name yasp-upgrade-db --network "$NET" \
  -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=status postgres:18-alpine >/dev/null
until docker exec yasp-upgrade-db pg_isready -U postgres -d status >/dev/null 2>&1; do sleep 1; done

echo "📦 Starting previous release: $PREVIOUS_IMAGE"
start_app "$PREVIOUS_IMAGE"
post service-groups '{"name":"Upgrade Group","slug":"upgrade-group"}'
post services '{"name":"Upgrade Service","slug":"upgrade-service","group":1,"status":"degraded"}'
post incidents '{"title":"Upgrade Incident","affectedServices":[1],"updates":[{"status":"investigating","message":"Upgrade incident message"}]}'
post maintenances '{"title":"Upgrade Maintenance","scheduledStartAt":"2099-01-10T10:00:00Z","scheduledEndAt":"2099-01-10T12:00:00Z"}'
post globals/settings '{"siteName":"Upgrade Site","customStatusMessage":"Upgrade banner"}'
INCIDENT="$(short_id incidents)"
MAINTENANCE="$(short_id maintenances)"

echo "⬆️  Starting the current build on the same database"
start_app "$NEW_IMAGE"

expect / "Upgrade Site"
expect / "Upgrade banner"
expect / "Upgrade Service"
expect / "Upgrade Maintenance"
expect / "Upgrade Incident"
expect "/i/$INCIDENT" "Upgrade incident message"
expect "/m/$MAINTENANCE" "Upgrade Maintenance"
expect /history "Incident History"

PAGES="$(curl -sf "$URL/api/pages?depth=0&limit=20")"
for slug in home incident maintenance history; do
  if [[ "$PAGES" != *"\"slug\":\"$slug\""* ]]; then echo "❌ built-in page \"$slug\" is missing"; exit 1; fi
done
echo "  ✓ built-in pages exist"

echo "🔒 Restarting without test mode: drafts must stay private"
start_app "$NEW_IMAGE" false

status() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
check() { # check <description> <actual> <expected>
  if [[ "$2" != "$3" ]]; then echo "❌ $1: got \"$2\", expected \"$3\""; exit 1; fi
  echo "  ✓ $1"
}

# No user exists yet (the previous release was seeded through test mode), so the first one can register
TOKEN="$(curl -sf -X POST -H 'Content-Type: application/json' "$URL/api/users/first-register" \
  -d "{\"email\":\"upgrade@example.test\",\"password\":\"$(openssl rand -hex 16)\"}" | sed -E 's/.*"token":"([^"]+)".*/\1/')"
check "an editor can create a draft page" "$(status -X POST -H 'Content-Type: application/json' -H "Authorization: JWT $TOKEN" \
  "$URL/api/pages" -d '{"title":"Private Draft Title","type":"page","slug":"private-draft","layout":[],"_status":"draft"}')" 201

DRAFT_QUERY="$URL/api/pages?where%5Bslug%5D%5Bequals%5D=private-draft"
count() { curl -s "$@" | sed -E 's/.*"totalDocs":([0-9]+).*/\1/'; }
check "the editor sees the draft through the API" "$(count -H "Authorization: JWT $TOKEN" "$DRAFT_QUERY&draft=true")" 1
check "a visitor does not see the draft through the API" "$(count "$DRAFT_QUERY")" 0
check "a visitor does not see it with draft=true either" "$(count "$DRAFT_QUERY&draft=true")" 0
check "a visitor cannot list page versions" "$(status "$URL/api/pages/versions")" 403
check "a visitor cannot create a page" "$(status -X POST -H 'Content-Type: application/json' "$URL/api/pages" \
  -d '{"title":"x","type":"page","slug":"visitor-page","_status":"published"}')" 403
check "a visitor cannot read incident templates" "$(status "$URL/api/incident-templates")" 403
check "a visitor cannot read maintenance templates" "$(status "$URL/api/maintenance-templates")" 403
check "a visitor cannot read subscriber groups" "$(status "$URL/api/subscriber-groups")" 403
check "a visitor does not see who an incident notifies" "$(curl -s "$URL/api/incidents?limit=1" | grep -c '"audience"')" 0
check "an editor sees who an incident notifies" "$(curl -s -H "Authorization: JWT $TOKEN" "$URL/api/incidents?limit=1" | grep -c '"audience"')" 1
check "a visitor cannot change the settings" "$(status -X POST -H 'Content-Type: application/json' "$URL/api/globals/settings" \
  -d '{"customCss":"body{display:none}"}')" 403

preview() { curl -s "$@" "$URL/private-draft?preview=true"; }
if [[ "$(preview)" == *"Private Draft Title"* ]]; then echo "❌ a visitor can open the draft with ?preview=true"; exit 1; fi
echo "  ✓ a visitor cannot open the draft with ?preview=true"
# Payload only takes the session cookie from a same-site request, as a browser sends it
if [[ "$(preview -H "Cookie: payload-token=$TOKEN" -H "Sec-Fetch-Site: same-origin")" != *"Private Draft Title"* ]]; then echo "❌ the editor cannot preview the draft"; exit 1; fi
echo "  ✓ the editor can preview the draft"

echo "✅ Upgrade test passed"
