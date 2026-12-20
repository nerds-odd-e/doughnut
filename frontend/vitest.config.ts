/// <reference types="vitest" />
/// <reference types="vite/client" />
import { URL, fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

import tailwindcss from "@tailwindcss/vite"
import vue from "@vitejs/plugin-vue"
import vueJsx from "@vitejs/plugin-vue-jsx"
import { playwrightWithTesterFrame } from "./vitestTesterFrame.ts"
import AutoImport from "unplugin-auto-import/vite"
import Components from "unplugin-vue-components/vite"
import Inspector from "unplugin-vue-inspector/vite"
import { VueRouterAutoImports } from "vue-router/unplugin"
import VueRouter from "vue-router/vite"
import checker from "vite-plugin-checker"
import { orchestratorGcReporter } from "./orchestratorGcReporter.ts"

// Check if we're running tests - Vitest sets process.env.VITEST
// This is the official and most reliable way to detect test mode
const isTest = process.env.VITEST !== undefined
const isCI = process.env.CI === "true"
const ciProofVitestReport = process.env.CI_PROOF_VITEST_REPORT

const repoRoot = fileURLToPath(new URL("..", import.meta.url))

const testExcludes = [
  "packages/template/*",
  "node_modules/**/*.spec.js",
  "node_modules/**/*.test.js",
  "node_modules/**/test.js",
  "**/setupVitest.ts",
  "**/setup*.ts",
]
const touchSpecs = "./**/*.touch.spec.ts"

const config = defineConfig({
  server: {
    fs: {
      allow: [fileURLToPath(new URL(".", import.meta.url)), repoRoot],
    },
  },
  resolve: {
    tsconfigPaths: true,
    alias: [
      {
        find: "@tests",
        replacement: fileURLToPath(new URL("./tests", import.meta.url)),
      },
      {
        find: "@",
        replacement: fileURLToPath(new URL("./src", import.meta.url)),
      },
      // Browser Mode needs the bundler build of Vue for template compilation
      { find: "vue", replacement: "vue/dist/vue.esm-bundler.js" },
      // Resolve from frontend so Vitest browser client can find it (transitive of vitest-browser-vue)
      {
        find: "@vue/compiler-core",
        replacement: fileURLToPath(
          new URL("./node_modules/@vue/compiler-core", import.meta.url)
        ),
      },
    ],
  },
  optimizeDeps: {
    include: [
      "vue",
      "vue-router",
      "@vue/compiler-core",
      "@testing-library/vue",
      "es-toolkit",
      "vue-content-loader",
      "gsap",
      "mini-debounce",
      "quill",
      "file-saver",
      "turndown",
      "vue-toastification",
      "vue-toastification/dist/index.mjs",
      "marked",
      "turndown-plugin-gfm",
    ],
    exclude: ["pdfjs-dist"],
  },
  test: {
    globals: true,
    // Keep automated test runs from opening the desktop browser, including --ui.
    open: false,
    environment: "node", // Browser mode uses 'node' environment
    // Parallel file imports overwhelm the browser orchestrator on CI runners.
    fileParallelism: !isCI,
    // The default (cores - 1) saturates local Chromium: clicks and Vitest's 5s mock-interception probe time out.
    maxWorkers: "50%",
    // Retries cover assertion-level flakes only; browser-orchestrator crashes
    // (file fails to load) are mitigated by orchestratorGcReporter + sharding.
    retry: isCI ? 1 : 0,
    reporters: [
      "default",
      // Force-GC the orchestrator page on CI to avoid Chromium renderer crashes.
      ...(isCI ? [orchestratorGcReporter()] : []),
      // CI writes a JSON report for the CI proof summary when this names a file.
      ...(ciProofVitestReport
        ? [
            ["json", { outputFile: ciProofVitestReport }] satisfies [
              "json",
              object,
            ],
          ]
        : []),
    ],
    setupFiles: ["./tests/setupVitest.ts"],
    include: ["./**/*.spec.{ts,tsx}"],
    exclude: [...testExcludes, touchSpecs],
    // Accepted cost: Vitest's default per-file isolation gives each spec its own
    // browser/global state at ~190–280ms per file (2026-09-19). Without it 216
    // of 339 files failed through shared state and the run was ~5x slower.
    browser: {
      enabled: true,
      headless: true,
      provider: playwrightWithTesterFrame(),
      screenshotDirectory: "vitest-test-results",
      instances: [
        { browser: "chromium" },
        // Touch specs run with real touch emulation, so `(pointer: coarse)` matches.
        {
          browser: "chromium",
          name: "chromium-touch",
          include: [touchSpecs],
          exclude: testExcludes,
          provider: playwrightWithTesterFrame({
            contextOptions: { hasTouch: true },
          }),
        },
      ],
    },
    // Disable coverage collection during tests (not needed for unit tests)
    coverage: {
      enabled: false,
    },
  },
  plugins: [
    tailwindcss(),
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => /^x-/.test(tag),
        },
      },
    }),
    // Disable Inspector during tests (saves ~0.3s)
    ...(isTest
      ? []
      : [
          Inspector({
            launchEditor: "cursor",
          }),
        ]),
    VueRouter({ caseSensitive: false }),
    vueJsx(),
    AutoImport({
      imports: ["vue", "vue-router", "vitest", VueRouterAutoImports],
      dts: false, // Disable dts generation during tests
    }),
    Components({}),
    // Disable checker plugin during test runs to speed up tests
    // Linting and type checking should be done separately, not during test execution
    ...(isTest
      ? []
      : [
          checker({
            typescript: true,
            vueTsc: true, // This will check Vue templates
            biome: true, // This will use Biome for linting
            overlay: false, // Disable overlay to prevent blocking e2e tests - errors still show in terminal
          }),
        ]),
  ],
})

export default config
