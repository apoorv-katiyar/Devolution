#!/usr/bin/env bash
# Start-up script for the development container.
set -euo pipefail

# The temporary database leaves lock files in /tmp, which survives
# "docker compose restart". Nothing else is running yet, so they are stale.
rm -f /tmp/.s.PGSQL.*

# Install only when the dependency files have changed since the last start.
dependency_sum() {
  {
    cat package.json yarn.lock .yarnrc.yml
    find packages plugins -name node_modules -prune -o -name package.json -print |
      sort | xargs -r cat
  } | sha256sum
}

stamp=node_modules/.deps-stamp
sum=$(dependency_sum)

if [[ "$sum" != "$(cat "$stamp" 2>/dev/null || true)" ]]; then
  yarn install --immutable
  rm -rf "${YARN_GLOBAL_FOLDER:?}"
  echo "$sum" >"$stamp"
fi

exec yarn start
