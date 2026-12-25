# 4. PostgreSQL for the portal's data

Date: 2026-12-25. Status: accepted.

## Context

The generated app keeps its data in a temporary database that starts empty every
time. Each restart lost everything registered in the portal and the keys that sign
sessions, so open browser tabs failed with "401 Unauthorized".

Backstage's backend works with PostgreSQL, MySQL and SQLite. Its plugins create their
tables with SQL migrations, so MongoDB and other document databases cannot be used.
Search has a PostgreSQL engine, and none for MySQL.

## Decision

Use PostgreSQL 18. In Docker it is the `database` service in `compose.yaml`, with its
data in a volume. Production connects to an external server through the `POSTGRES_*`
variables in `app-config.production.yaml`.

Running directly on Windows and the end-to-end tests keep using the temporary
PostgreSQL 18, which needs no setup.

## Consequences

Data and sessions survive a restart in Docker, and development uses the same engine
as production. The development database has no password, because nothing outside
Docker can reach it. Backups, encryption and a restricted database user are part of
Phase 4 of the [roadmap](../ROADMAP.md).

A service created through the portal can still use any database, including MongoDB.
