#!/usr/bin/env bash
# Runs the browser tests against a local copy of the repo.
# Needs Node and Playwright with Chromium (npm i -g playwright; npx playwright install chromium).
# Usage: tests/run.sh            all tests
#        tests/run.sh erp-e2e    one test (file name without .js)
set -u
cd "$(dirname "$0")/.."
PORT=${PORT:-8799}
python3 -m http.server "$PORT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1
export BASE="http://localhost:$PORT/"
TESTS=${1:-"erp-e2e erp-stripped-save therapy-shared therapy-save-on-hide prize-wheel-one-prize therapy-monkey robustness"}
fail=0
for t in $TESTS; do
  printf '%-24s ' "$t"
  if out=$(cd tests && timeout 900 node "$t.js" 2>&1); then echo PASS; else echo FAIL; echo "$out" | tail -25 | sed 's/^/    /'; fail=1; fi
done
exit $fail
