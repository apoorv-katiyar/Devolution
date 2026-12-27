# Contributing

## Setup

Node.js 26.15.1 (see `.nvmrc`), Corepack, then `yarn install`. This also
installs the Git hooks. See the [README](README.md) for how to run the portal.

## Workflow

1. Branch from `master`, for example `feat/catalog-teams` or `fix/startup`.
2. Commit using [Conventional Commits](https://www.conventionalcommits.org/):
   `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `build:`, `ci:`, `chore:`.
3. Open a pull request. All CI jobs must pass before merging.

## Checks

| Command               | Checks                  | Runs               |
| --------------------- | ----------------------- | ------------------ |
| `yarn lint-staged`    | Staged files            | On commit, locally |
| `yarn tsc`            | Types                   | CI                 |
| `yarn lint:all`       | Lint                    | CI                 |
| `yarn prettier:check` | Formatting              | CI                 |
| `yarn test`           | Unit tests              | CI                 |
| `yarn test:e2e`       | Sign-in, catalog, CI/CD | CI                 |

For `yarn test:e2e`, run `yarn playwright install chromium` once. These tests start
their own copy of the portal on other ports, so yours can keep running.

CI also starts the Docker setup with its cluster, [scans](docs/ci-cd.md#security-scans) the
source and the production image, and runs the pipeline of the services on the template.
`.github/workflows/service.yml` and `cluster/chart` are used by every service, so a change
there affects all of them.

## Dependencies

- Use Yarn only. `yarn.lock` is the single lock file: never add
  `package-lock.json` ([why](docs/adr/0001-yarn-is-the-only-package-manager.md)).
  Only the services made from a template use npm, in their own repositories.
- Releases younger than three days are held back (`npmMinimalAgeGate`). Do not
  bypass this; use the previous version.

## Secrets

Never commit tokens or passwords. Pass them as environment variables. Local
overrides go in `app-config.local.yaml`, which Git ignores.
