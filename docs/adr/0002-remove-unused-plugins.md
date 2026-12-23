# 2. Remove plugins that are not used

Date: 2026-12-23. Status: accepted.

## Context

The starter enables more plugins than we use. Each one adds code, dependencies
and, for backend plugins, an API to secure.

## Decision

Remove Kubernetes, notifications (including the scaffolder notification action)
and MCP actions. Keep signals: the frontend's user settings storage depends on
it, and the catalog page fails to load without it.

## Consequences

The demo template no longer sends a notification. A removed plugin can be added
back when someone needs it. End-to-end tests check that these three backend
APIs are absent and that the catalog still loads.
