# Phase 1 (Standards and CI) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every change is checked automatically, locally on commit and in CI on each pull request.

**Architecture:** One set of Yarn scripts is the source of truth. Git hooks run the fast ones, GitHub Actions runs all of them.

**Tech Stack:** Yarn 4.19.0, Node 26.15.1, Lefthook, lint-staged, commitlint, Playwright, GitHub Actions.

**Spec:** [`docs/ROADMAP.md`](../../ROADMAP.md), Phase 1.

## Global Constraints

- Conventional Commits. No direct commits to `main` after the initial one.
- One lock file, `yarn.lock`. No `package-lock.json`.
- Actions pinned by exact release tag, tools by exact version.
- Workflow token is read-only.
- No secrets in Git.

## Review Focus

- The Docker image has no Git: installing hook tooling must not break its `yarn install`.
- A fresh clone on Windows with `core.autocrlf=true` must still pass the formatting check.
- Removing a plugin must not leave config or menu entries behind.

---

### Task 1: Commit the setup work

- [ ] Rename `master` to `main`, create `feat/phase-1-standards-ci`.
- [ ] Commit the Yarn upgrade, the local-only backend address, the Docker setup and the docs as separate commits.

### Task 2: Formatting and editor standards

**Files:** create `.editorconfig`, `.nvmrc`; modify `.gitattributes`, `.gitignore`, `.yarnrc.yml`, `package.json`.

- [ ] Run `yarn prettier:check`; expect FAIL on `.yarnrc.yml`.
- [ ] LF line endings for all text files; 2-space indentation; `.nvmrc` is `26.15.1` and no longer ignored; `lint` compares with `origin/main`.
- [ ] Run `yarn prettier:check`; expect PASS. Commit.

### Task 3: Remove unused plugins

**Files:** `packages/app/package.json`, `packages/app/src/modules/nav/Sidebar.tsx`, `packages/app/e2e-tests/app.test.ts`, `packages/backend/{package.json,src/index.ts}`, `app-config.yaml`, `playwright.config.ts`.

- [ ] Add e2e assertions: the catalog lists `example-website`; no sidebar link named `Notifications` or `Kubernetes`. Run `yarn test:e2e`; expect FAIL.
- [ ] Remove Kubernetes, notifications, signals and MCP actions packages, imports, menu entry and config.
- [ ] Run `yarn test:e2e`, `yarn tsc`, `yarn lint:all`, `yarn test`; expect PASS. Commit.

### Task 4: Git hooks

**Files:** create `lefthook.yml`, `commitlint.config.js`; modify `package.json`.

- [ ] Add the four tools. `pre-commit` runs `yarn lint-staged`; `commit-msg` runs `yarn commitlint --edit`.
- [ ] A commit with message `bad message` is rejected; `chore: ...` is accepted.
- [ ] Rebuild the Docker setup from empty volumes; `bash docker/test-stale-lock.sh` passes. Commit.

### Task 5: CI

**Files:** create `.github/workflows/ci.yml`, `.github/pull_request_template.md`.

- [ ] Job `verify`: immutable install, no `package-lock.json`, commit messages, `tsc`, `lint:all`, `prettier:check`, `test`, `build:all`, `test:e2e`.
- [ ] Job `container`: build the development image and run `docker/test-stale-lock.sh`.
- [ ] Validate with `actionlint`; run each `verify` command locally. Commit.

### Task 6: Documentation

**Files:** create `CONTRIBUTING.md`, `docs/adr/0001-yarn-is-the-only-package-manager.md`, `docs/adr/0002-remove-unused-plugins.md`; modify `README.md`, `docs/ROADMAP.md`.

- [ ] Write them, run `yarn prettier:check`, commit.

### Task 7: Publish (needs the owner's GitHub sign-in)

- [ ] Create the repository, push `main` and the branch, open the pull request.
- [ ] Add `.github/CODEOWNERS` with the verified GitHub username.
- [ ] Protect `main`: pull request and both jobs required.
