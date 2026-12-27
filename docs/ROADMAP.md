# Developer portal roadmap (Backstage)

Status: **approved** on 23 December 2026. Phase 1 is finished except for the protection of
`master`. The [CI/CD flow](#cicd-flow), approved on 25 December 2026, is built and waits for
its first real service.

## Goal

Take the local Backstage starter to a secure, tested and deployable developer
portal, using open-source tooling, one phase at a time. Each phase is reviewed
and approved before the next one starts.

## Where we are (baseline, 23 December 2026)

Backstage runs on Windows and in Docker with guest sign-in and demo data.

| Check                                  | Result                                           |
| -------------------------------------- | ------------------------------------------------ |
| Type check, lint                       | Pass                                             |
| Unit tests                             | Pass, but there is only 1 test                   |
| End-to-end tests                       | Present, not run                                 |
| Formatting                             | Fails on `.yarnrc.yml` (changed during setup)    |
| Dependency audit                       | 2 critical and 39 high advisories, in 4 packages |
| CI, branch protection, secret scanning | None                                             |

### Known security gaps

| Gap                                                                              | Why it matters                                                                                                                                | Fixed in |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `tar`, `websocket-driver` (critical and high), `react-router`, `domutils` (high) | Known vulnerabilities, mostly denial of service. Only `react-router` is part of the running portal (its web pages), the rest is build tooling | Phase 2  |
| Permission policy is "allow all"                                                 | Every signed-in user can do everything                                                                                                        | Phase 3  |
| Production has no working sign-in                                                | It needs its own GitHub OAuth App and a public address                                                                                        | Phase 3  |
| Every package may run install scripts (`enableScripts: true`)                    | A compromised package can run code at install time                                                                                            | Phase 2  |

## Approach

| Option                                             | Trade-off                                                                              |
| -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **A. Foundation and security first (recommended)** | Portal features arrive later, but everything added afterwards is checked automatically |
| B. Portal features first                           | Something to show sooner; security and standards become rework                         |
| C. Deploy first                                    | Early real environment, but it would expose the gaps above                             |

## Definition of done (every phase)

- Change is reviewed through a pull request, with Conventional Commit messages.
- Type check, lint, formatting and tests pass in CI (from Phase 1).
- No new critical or high findings. Any exception is written down with an owner
  and a review date.
- No secrets in Git. Versions of actions, images and tools are pinned.
- Documentation is updated, and significant decisions have a short decision
  record in `docs/adr/`.

## Phases

### CI/CD flow

Takes a service from a template to a running deployment, and brings forward parts of
phases 2, 4, 5 and 7. [ci-cd.md](ci-cd.md) describes it.

**Done when:** a new service is deployed from the portal, and every later change to it
needs only a pull request.

### Phase 1: Standards and CI

- Push to a remote repository with a protected main branch and `CODEOWNERS`.
- Fix formatting. Add `.editorconfig`, `.gitattributes` and a Node version file.
- Git hooks with Lefthook: lint-staged, commitlint.
- CI: immutable install, type check, lint, formatting, tests, build, end-to-end.
- Remove plugins we do not use.
- `CONTRIBUTING.md` and the first decision records.

**Done when:** a pull request that breaks any check cannot be merged.

### Phase 2: Supply-chain security

- Fix or formally accept each current advisory. `react-router` may depend on an
  upstream Backstage release. Then let the scan of the portal's packages fail the
  pipeline, like the other scans.
- Renovate for dependency updates.
- Gitleaks (secrets in earlier commits), Semgrep CE (code), Hadolint (Dockerfiles). Trivy
  already scans the source and all images, on every change and every week.
- Software bill of materials with Syft.
- Allow install scripts only for packages that need them.

**Done when:** the scans run on every pull request and weekly, with no
unexplained critical or high findings.

### Phase 3: Sign-in and permissions

- Single sign-on: GitHub OAuth, or Keycloak if it must be self-hosted.
- Map users and groups into the catalog.
- Replace "allow all" with a least-privilege permission policy, with tests.
- Keep secrets outside the repository; provide `.env.example`.
- Tighten CORS and content security policy.

**Done when:** an anonymous user gets nothing, and tests prove what each role can
and cannot do.

### Phase 4: Production packaging

- Multi-stage production image, so that building it does not depend on the host.
- External PostgreSQL with backups, a tested restore, encrypted connections and a
  restricted database user.
- TLS through a reverse proxy (Traefik).
- OWASP ZAP baseline scan. Images are signed already, by GitHub instead of Cosign.

**Done when:** a production-like stack starts from one command, passes the
scans, and survives a restart without losing data.

### Phase 5: Deployment and infrastructure as code

- The local cluster with Argo CD exists already. Add the chosen target.
- The portal itself, with the official Backstage Helm chart.
- Run only images that our pipelines signed.
- Infrastructure with OpenTofu. Secrets with OpenBao or the platform's store.

**Done when:** an environment can be rebuilt from Git, and a rollback has been
tried.

### Phase 6: Observability and operations

- OpenTelemetry, Prometheus, Grafana and Loki.
- Service level objectives, alerts and runbooks.

**Done when:** a deliberately caused failure raises an alert that leads to a
runbook.

### Phase 7: Portal content

- Register real services, owners and APIs in the catalog.
- More software templates. The first one, a Node.js service, includes the CI and security
  standards above.
- TechDocs. Add further open-source plugins only when there is a user for them.

**Done when:** a new service can be created from a template and appears in the
catalog with docs and passing CI.

## Open decisions

| Decision                | Proposed default                                                                                                 | Needed by |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- | --------- |
| Code hosting and CI     | GitHub and GitHub Actions. The service is not open source; Forgejo or GitLab CE are the self-hosted alternatives | Phase 1   |
| Who will use the portal | You now, a small team later                                                                                      | Phase 3   |
| Identity provider       | GitHub OAuth                                                                                                     | Phase 3   |
| Deployment target       | Local k3s, cloud decided later                                                                                   | Phase 5   |

Docker Desktop is also not open source and has paid terms for larger
organisations. Podman is the alternative if that matters.
