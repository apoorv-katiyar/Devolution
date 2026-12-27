# 5. CI/CD with GitHub Actions and Argo CD

Date: 2026-12-25. Status: accepted.

## Context

Services created in the portal need tests, security scans, an image and a deployment
without each team building its own pipeline. The result has to be visible in the portal,
and the portal should not become a place where one stolen key opens everything.
[docs/ci-cd.md](../ci-cd.md) describes how it works.

## Decision

- **People act on GitHub as themselves.** Templates and the CI/CD tab use the GitHub access
  of the signed-in person. The portal stores no key that can change repositories, and
  refuses templates without the person's access (`requireScmUserCredentials`).
- **One pipeline for all services.** Their repositories only refer to
  `.github/workflows/service.yml` on `master`, so an improvement reaches all of them. Our own
  CI runs it on the template first, because a mistake there would reach all of them too.
- **Git decides what runs.** The pipeline writes the exact image to the service's `deploy`
  branch. Argo CD follows that branch, so GitHub needs no access to the cluster, and the
  branch is the history of deployments.
- **A person approves the first deployment.** A service runs on the cluster only after
  someone merges its file in `cluster/services`.
- **GitHub signs the images** (artifact attestations), with a short-lived identity instead
  of a signing key that we would have to protect.
- **Trivy scans, as a container pinned by its digest.** In March 2026 attackers replaced
  almost all version tags of its GitHub action
  ([advisory](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23)).
- **Two small pages of our own** show pull requests and deployments. The available Argo CD
  plugin changed the look of the whole portal and hid part of the status, and the pull
  request plugin only shows whole teams. Pipelines use the GitHub Actions plugin.
- **k3s for the local cluster**, because it runs as one container in `compose.yaml` and
  needs nothing else on the computer.

## Consequences

- A person needs write access to a repository to start a pipeline again in the portal.
- A mistake in `service.yml` on `master` affects every service. Pinning it to a version per
  repository would avoid that, at the price of updating each of them.
- All pipelines run again every week without publishing, because vulnerabilities become
  known in versions that did not change. Base images and packages are pinned, so this finds
  the same as a scan of the published images.
- Vulnerable packages of the portal do not stop its pipeline, because some have to wait for
  Backstage. GitHub lists them until Phase 2 of the [roadmap](../ROADMAP.md) is done.
- Services get their updates from Dependabot, because Renovate would first need an app
  installed in the GitHub account.
