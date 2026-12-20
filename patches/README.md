# Dependency patches

Applied by pnpm through `patchedDependencies` in `pnpm-workspace.yaml`. Managing them: `.agents/skills/dependency-patches/SKILL.md`.

## @vitest/browser@5.1.2

Vitest 5.1.2 caches the browser tester's first WebSocket `openPromise`. After a reconnect, `waitForConnection()` can keep awaiting that stale promise and reject with `Cannot connect to the server in 60 seconds`, which fails the file load (`Failed to run the test …`).

The patch applies the upstream client fix from [vitest#12304](https://github.com/vitest-dev/vitest/pull/12304): `waitForConnection()` checks the current socket and shares one pending-open set across reconnects.

**Still needed?** Drop the patch when `@vitest/browser` is newer than 5.1.2 and `dist/client.js` no longer stores `openPromise`. Until then, `pnpm install` must keep `patchedDependencies` pointing at this file, and the loaded `dist/client.js` must contain `pendingConnections`.

## find-cypress-specs@1.54.9.patch

Not listed in `patchedDependencies`, so it isn't applied.
