# 1. Yarn is the only package manager

Date: 2026-12-23, updated 2026-12-25. Status: accepted.

## Context

Backstage is a Yarn workspace monorepo. Its generator ships a `yarn.lock` and
its tooling calls Yarn.

## Decision

Use Yarn 4, with the version pinned in `package.json` and `.yarn/releases`.
`yarn.lock` is committed. There is no `package-lock.json`.

## Consequences

`npm install` must not be run in this repository: it would ignore `yarn.lock`
and create a second lock file that drifts from it. CI fails if
`package-lock.json` exists, and installs with `--immutable` so the lock file
cannot change unnoticed.

Services made from a template are separate projects and use npm. That is why there is a
`package-lock.json` in `templates`.
