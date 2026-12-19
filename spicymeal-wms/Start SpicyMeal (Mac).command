#!/bin/bash
# SpicyMeal ERP - starter for a Mac. Double-click this file in Finder.
# The first time, macOS may ask whether to open it: choose Open (or right-click the file and choose Open).
cd "$(dirname "$0")" || exit 1
printf '\033]0;SpicyMeal ERP\007'

finish() { echo; read -r -p "  Press Return to close this window. " _; exit "$1"; }

echo
echo "  SpicyMeal ERP"
echo "  -------------"
echo

# A window opened by a double-click does not always know where Homebrew keeps Node.js.
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"

if ! command -v node >/dev/null 2>&1; then
  echo "  Node.js is not installed yet."
  echo "  Please install the LTS version from https://nodejs.org and then double-click this file again."
  finish 1
fi
if ! node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)"; then
  echo "  Your Node.js is too old (this system needs version 22.13 or newer)."
  echo "  Please install the LTS version from https://nodejs.org and then double-click this file again."
  finish 1
fi

PORT="${PORT:-3000}"
if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "  The system is already running in another window. Opening it in your browser..."
  open "http://localhost:$PORT" >/dev/null 2>&1
  finish 0
fi

echo "  Starting... your browser will open in a few seconds."
echo "  Keep this window open while you use the system. Close it to stop."
echo
( sleep 3; open "http://localhost:$PORT" ) >/dev/null 2>&1 &
node --disable-warning=ExperimentalWarning src/server.js
echo
echo "  The system stopped. If you saw an error above, send a screenshot of this window."
finish 0
