# 2. Remove plugins that are not used

Date: 2026-12-23, updated 2026-12-25. Status: accepted.

## Context

The starter enables more plugins than we use. Each one adds code, dependencies
and, for backend plugins, an API to secure.

## Decision

Remove Kubernetes, notifications (including the scaffolder notification action),
MCP actions, the proxy, the visualizer and the consent page for outside apps. Keep
signals: the frontend's user settings storage depends on it, and the catalog page
fails to load without it.

## Consequences

A removed plugin can be added back when someone needs it. End-to-end tests check
that the removed backend APIs are absent and that the catalog still loads.
