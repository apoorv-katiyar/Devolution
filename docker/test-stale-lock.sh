#!/usr/bin/env bash
# Checks that the development container starts despite a leftover database lock.
# Run from the repository root: bash docker/test-stale-lock.sh
# START_SCRIPT overrides the script under test.
set -euo pipefail

# Runs inside the container. It exits as soon as the outcome is known, which
# also stops the container and everything the start-up script launched.
# shellcheck disable=SC2016 # expands inside the container, not here
check='
  printf "1\n/tmp\n" >/tmp/.s.PGSQL.8000.lock
  "${START_SCRIPT:-dev-start.sh}" >/tmp/start.log 2>&1 &
  pid=$!
  outcome="lock file .* already exists|Plugin initialization complete"
  for _ in $(seq 1 300); do
    grep -qE "$outcome" /tmp/start.log && break
    kill -0 "$pid" 2>/dev/null || break
    sleep 3
  done
  grep -m1 -E "$outcome" /tmp/start.log || tail -n 20 /tmp/start.log
'

output=$(docker compose run --rm -T --no-deps \
  -e "START_SCRIPT=${START_SCRIPT:-dev-start.sh}" \
  backstage bash -c "$check" 2>&1) || true

if grep -q "Plugin initialization complete" <<<"$output"; then
  echo "PASS: started with a stale lock file present"
else
  echo "FAIL:"
  tail -n 5 <<<"$output"
  exit 1
fi
