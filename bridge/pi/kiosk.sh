#!/usr/bin/env bash
# GetPark gate screen for Raspberry Pi (Zero 2 W / 3 / 4 / 5) on a 7" or 10" HDMI display.
# Started from tty1 auto-login (see setup-pi.sh). Runs Chromium full-screen inside the "cage" Wayland kiosk.
# Settings: /etc/getpark/kiosk.env  (GATE, ROTATE, URL, LITE)
set -u
[ -f /etc/getpark/kiosk.env ] && . /etc/getpark/kiosk.env
GATE="${GATE:-OUT-1}"
ROTATE="${ROTATE:-0}"          # 0 | 90 | 180 | 270  (portrait screen = 90 or 270)
LITE="${LITE:-1}"              # 1 = light animations (Pi Zero 2 W), 0 = full
URL="${URL:-http://127.0.0.1:8080/display?gate=${GATE}&lite=${LITE}}"

if [ -z "${WAYLAND_DISPLAY:-}" ]; then
  # wait for the local bridge (max ~60 s), then start the compositor; restart it if it ever exits
  for _ in $(seq 1 30); do curl -fs -o /dev/null http://127.0.0.1:8080/health && break; sleep 2; done
  while true; do
    cage -d -s -- "$0" >/tmp/getpark-cage.log 2>&1
    sleep 3
  done
fi

# --- inside cage ---
if [ "$ROTATE" != "0" ] && command -v wlr-randr >/dev/null; then
  OUT="$(wlr-randr | awk '/^[A-Z]/{print $1; exit}')"
  [ -n "$OUT" ] && wlr-randr --output "$OUT" --transform "$ROTATE" || true
fi

BROWSER="$(command -v chromium-browser || command -v chromium)"
PROFILE=/tmp/getpark-chromium
while true; do
  rm -rf "$PROFILE"
  "$BROWSER" \
    --kiosk --app="$URL" \
    --ozone-platform=wayland \
    --user-data-dir="$PROFILE" --disk-cache-size=1 --incognito \
    --noerrdialogs --disable-infobars --no-first-run --no-default-browser-check \
    --disable-translate --disable-features=Translate,MediaRouter,OptimizationHints,InterestFeedContentSuggestions \
    --disable-component-update --check-for-update-interval=31536000 --disable-background-networking \
    --disable-pinch --overscroll-history-navigation=0 --disable-session-crashed-bubble \
    --renderer-process-limit=1 --password-store=basic \
    >/tmp/getpark-chromium.log 2>&1
  sleep 2
done
