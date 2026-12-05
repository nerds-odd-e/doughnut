---
id: SEED-135
status: dormant
planted: 2026-12-05
planted_during: tightening Biome rules for e2e_test, which showed that nothing typechecks the E2E sources
trigger_when: this story is selected from the product backlog
scope: One story to typecheck the E2E sources in CI and burn down their existing type errors
---

# SEED-135: Typecheck the E2E sources

## Why This Matters

Cypress bundles `e2e_test/` with esbuild, which strips types without checking
them, and no script or CI job runs `tsc` on `e2e_test/tsconfig.json`. Type
errors in step definitions, page objects, and support code therefore never fail
a build. On 2026-12-05, `tsc -p e2e_test/tsconfig.json --noEmit` reported the
same 309 errors at `59e55dde1f` and at `029104e641`, which tightened the
`e2e_test` Biome rules.

Observed causes, from that run and a trial fix of the path mapping that was
reverted:

- `compilerOptions.paths` maps `@generated/*` to
  `../packages/generated/donut-backend-api/*`, so
  `@generated/donut-backend-api/sdk.gen` resolves to a doubled
  `donut-backend-api/donut-backend-api` path (36 unresolved-module errors). The
  esbuild bundler also aliases `@/utils`, which the tsconfig does not map.
  Correcting both mappings left 281 errors, because the newly resolved imports
  are then checked.
- About 40 step callbacks return `Cypress.Chainable`, which the Cucumber
  preprocessor's `StepCallback` type does not accept.
- Page objects composed by spreading other objects lose their `this` and member
  types (for example, `Property 'moreOptions' does not exist`, and `TS2684`
  `this`-context errors), about 85 errors.
- Step definitions import two different `DataTable` types, from
  `@cucumber/cucumber` and from `@badeball/cypress-cucumber-preprocessor`.
- Smaller groups: possibly-undefined values under strict index access, and
  Cypress `.then` subject typing.

## Story Decomposition

<a id="typecheck-e2e-sources-in-ci"></a>

### Typecheck the E2E sources in CI

**Identity:** SEED-135#typecheck-e2e-sources-in-ci
```json dough-story-state
{"schemaVersion":1,"refinement":"refined","approach":"planned","plan":"../slice-plans/118-typecheck-e2e-sources/PLAN.md"}
```

**Goal.** A Donut developer changing step definitions, page objects, or E2E
support code learns about type errors from the Lint check, as they already do
for frontend code, instead of from a runtime Cypress failure or not at all.

**Scope.**

- `pnpm cy:lint`, which `pnpm lint:all` and the CI Lint job run, typechecks
  `e2e_test/tsconfig.json` with zero errors allowed.
- The E2E tsconfig resolves the same module aliases as the Cypress bundler
  (`@generated/donut-backend-api`, `@/routes`, `@/utils`).
- The existing errors are fixed, so the check passes on the current sources. A
  zero-error check replaces an error-count ratchet: no count file or comparison
  tooling is added.
- Scope limit: type-level changes only. E2E scenarios, step text, and their
  observable behavior stay unchanged.

**Key examples.**

- Given the current E2E sources, `pnpm cy:lint` passes.
- Given a step definition whose callback passes a `number` where a page-object
  method takes a `string`, `pnpm cy:lint` fails and names that file and line.
- Given a step definition that imports `@/utils/noteIdUrl`, the typecheck
  resolves it the same way the Cypress bundle does.
