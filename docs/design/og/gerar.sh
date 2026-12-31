#!/bin/sh
# Gera focusfoxfun-og.png a partir de og.html. Precisa do Google Chrome.
set -e
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PERFIL="$(mktemp -d)"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
  --user-data-dir="$PERFIL" --force-device-scale-factor=1 --window-size=1280,640 \
  --virtual-time-budget=3000 --screenshot="$PWD/focusfoxfun-og.png" "file://$PWD/og.html"
