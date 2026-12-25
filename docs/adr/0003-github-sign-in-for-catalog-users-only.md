# 3. GitHub sign-in, limited to users in the catalog

Date: 2026-12-23, updated 2026-12-25. Status: accepted.

## Context

Guest sign-in needs no password. The permission policy still allows every
signed-in user to do everything.

## Decision

Add GitHub as a sign-in provider and match the GitHub username to a `User`
entity in the catalog. Do not enable
`dangerouslyAllowSignInWithoutUserInCatalog`.

Do not offer guest sign-in, not even locally. The guest provider stays installed
but switched off. Only the end-to-end tests turn it on, because a real GitHub
sign-in cannot be automated.

## Consequences

Each person needs an entry in `catalog/org.yaml` before they can sign in. Any GitHub
account with a listed name gets in, so the catalog must not contain made-up users:
`guest` from the demo data, for example, is a real GitHub account.
Credentials are supplied per machine and are not committed. Without them nobody
can sign in, so a new developer creates a GitHub OAuth App first. Production sign-in
and a least-privilege permission policy remain Phase 3 work.
