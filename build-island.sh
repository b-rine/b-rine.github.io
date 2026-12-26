#!/usr/bin/env bash
# Builds the hidden island from a checkout of islet and puts it beside the homepage.
# usage: ./build-island.sh ../islet
set -euo pipefail
islet=$(realpath "$1")
[ -d "$islet/island/node_modules" ] || npm ci --prefix "$islet/island" --no-audit --no-fund
rm -rf island
ISLET_OUT="$PWD/island" npm run build --silent --prefix "$islet/island" > /dev/null
cp "$islet/homepage/cube.js" cube.js
