# Typecheck the E2E sources in CI

**Source:** [Typecheck the E2E sources in CI](../../seeds/SEED-135-typecheck-e2e-sources.md#typecheck-e2e-sources-in-ci)
**Identity:** SEED-135#typecheck-e2e-sources-in-ci

## Goal and scope

`pnpm cy:lint` (run by `pnpm lint:all` in the CI Lint job) typechecks
`e2e_test/tsconfig.json` with zero errors allowed, like `frontend:lint` runs
`vue-tsc --noEmit`.

- Exclusions: no error-count ratchet, no change to E2E scenarios, step text, or
  observable behavior.
- Assumption: the generated backend client under `packages/generated/` is
  tracked in Git, so the typecheck needs no generation step in CI.

## Outside-in proof

- `CURSOR_DEV=true nix develop -c pnpm exec tsc -p e2e_test/tsconfig.json`
  reports zero errors (baseline 2026-12-05 at `029104e641`: 309; 281 with the
  corrected path mapping).
- `pnpm cy:lint` fails with a seeded type error in a step definition, and
  passes once it is removed.
- Runtime safety of code-body edits: `pnpm cy:run --spec` on features whose
  step definitions or page objects changed beyond pure type annotations.

## Slices

### 1. E2E typecheck resolves bundler aliases and step callbacks return nothing

Type: Structure
Status: done
Proof: error count falls from 281 by the step-callback and `DataTable` groups.

Correct `@generated/*` and add `@/utils/*` in `e2e_test/tsconfig.json`. The
local `cypress-cucumber.d.ts` augments the package module instead of replacing
it, so step callbacks use the package's own types and step definitions use the
preprocessor's `DataTable`.

### 2. Composed page objects keep their member and `this` types

Type: Structure
Status: done
Proof: TS2339/TS2684 errors in `start/pageObjects` reach zero.

Mixin methods that called sibling mixins through `this` call exported module
functions instead.

### 3. Remaining E2E type errors fixed

Type: Structure
Status: done
Proof: `tsc -p e2e_test/tsconfig.json` reports zero errors; E2E runs on
features whose code bodies changed.

### 4. Lint fails on an E2E type error

Type: Behavior
Status: done
Proof: `pnpm cy:lint` fails on a seeded type error and passes without it.

Behavior: E2E sources with a type error → `pnpm cy:lint` → fails naming the
file and line.

## Accepted proof (2026-12-05)

- `tsc -p e2e_test/tsconfig.json`: 0 errors (from 309).
- `pnpm cy:lint` with `const seededTypeError: string = 42` appended to
  `step_definitions/circle.ts`: exit 2,
  `circle.ts(226,7): error TS2322`. After removal: exit 0.
- `pnpm cy:run --spec` on `note_refinement`, `note_property_layout`,
  `note_deletion`, `spaced_repetition`, `conversation_about_a_note`,
  `manage_ai_models`, `folder_page_readme`, `note_frontmatter_image`,
  `assimilation_property_order`, `reorganize_layout`, `reading_record`,
  `epub_book`: 83/83 passing. Limitation: every `@interactiveCLI` feature is
  `@ignore`d, so the simplified interactive-CLI hooks were not exercised.

## Learnings

- The DB reset retry in `testability.ts` never retried: Cypress `.then`
  ignores a second (error) callback. Retries now chain on the promise.
- Typechecking surfaced dead code, deleted: the unused `@mockMineruLib` hooks
  and tasks, an unused step calling a nonexistent page-object method, a
  duplicate `unwrapData`, and the orphaned `@cucumber/cucumber` dependency.
