#!/usr/bin/env bash
# Checks that the development container starts despite a leftover database lock.
# Run from the repository root: bash docker/test-stale-lock.sh
set -euo pipefail

output=$(docker compose run --rm -T --no-deps backstage bash -c '
  printf "1\n/tmp\n" >/tmp/.s.PGSQL.8000.lock
  timeout 300 dev-start.sh 2>&1 |
    grep -m1 -E "lock file .* already exists|Plugin initialization complete"
' 2>&1) || true

if grep -q "Plugin initialization complete" <<<"$output"; then
  echo "PASS: started with a stale lock file present"
else
  echo "FAIL:"
  tail -n 5 <<<"$output"
  exit 1
fi
