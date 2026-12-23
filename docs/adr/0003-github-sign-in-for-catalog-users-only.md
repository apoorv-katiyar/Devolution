# 3. GitHub sign-in, limited to users in the catalog

Date: 2026-12-23. Status: accepted.

## Context

Guest sign-in works only in local development. The permission policy still
allows every signed-in user to do everything.

## Decision

Add GitHub as a sign-in provider and match the GitHub username to a `User`
entity in the catalog. Do not enable
`dangerouslyAllowSignInWithoutUserInCatalog`. Keep guest for local development.

## Consequences

Each person needs an entry in `catalog/users.yaml` before they can sign in.
Credentials are supplied per machine and are not committed. Production sign-in
and a least-privilege permission policy remain Phase 3 work.
