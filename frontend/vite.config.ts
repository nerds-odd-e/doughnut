/// <reference types="vite/client" />
import { URL, fileURLToPath } from 'node:url'
import { type Plugin, defineConfig } from 'vite'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import Inspector from 'unplugin-vue-inspector/vite'
import { VueRouterAutoImports } from 'vue-router/unplugin'
import VueRouter from 'vue-router/vite'
import checker from 'vite-plugin-checker'

// Check if we're running tests - Vitest sets process.env.VITEST
// This is the official and most reliable way to detect test mode
const isTest = process.env.VITEST !== undefined
const backendOrigin =
  process.env.FRONTEND_BACKEND_ORIGIN ?? 'http://localhost:9081'

// lightningcss silently drops CSS rules it can't parse; Tailwind only console.warns. See patches/README.md.
const failOnCssOptimizeWarnings = (): Plugin => {
  let warned = false
  return {
    name: 'fail-on-css-optimize-warnings',
    apply: 'build',
    buildStart() {
      const warn = console.warn
      console.warn = (...args: unknown[]) => {
        if (String(args[0]).includes('while optimizing generated CSS')) warned = true
        warn(...args)
      }
    },
    closeBundle() {
      if (warned)
        throw new Error('CSS optimize warnings: lightningcss dropped rules (see above)')
    },
  }
}

// shortcut: plugin-vue and @tailwindcss/vite still read css.devSourcemap, delete once both read dev.sourcemap.css
const mirrorCssDevSourcemap = (): Plugin => ({
  name: 'mirror-css-dev-sourcemap',
  enforce: 'pre',
  configResolved(config) {
    config.css.devSourcemap = config.dev.sourcemap.css
  },
})

const config = defineConfig({
  // pdf.js uses `new Worker(src, { type: 'module' })`; match that in dev and build.
  worker: { format: 'es' },
  resolve: {
    tsconfigPaths: true,
    alias: [
      {
        find: '@tests',
        replacement: fileURLToPath(new URL('./tests', import.meta.url)),
      },
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  dev: {
    // Disable CSS sourcemaps during tests (saves ~0.3s)
    sourcemap: { css: !isTest },
  },
  plugins: [
    mirrorCssDevSourcemap(),
    failOnCssOptimizeWarnings(),
    tailwindcss(),
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => /^x-/.test(tag),
        },
      },
    }),
    // Disable Inspector during tests (saves ~0.3s)
    ...(isTest ? [] : [
      Inspector({
        launchEditor: 'cursor',
      }),
    ]),
    VueRouter({ caseSensitive: false }),
    vueJsx(),
    AutoImport({
      imports: ['vue', 'vue-router', 'vitest', VueRouterAutoImports],
      // Disable dts generation during tests (saves ~0.3s)
      dts: !isTest,
    }),
    Components({}),
    // Disable checker plugin during test runs to speed up tests
    // Linting and type checking should be done separately, not during test execution
    ...(isTest ? [] : [
      checker({
        typescript: true,
        vueTsc: true, // This will check Vue templates
        biome: true,  // This will use Biome for linting
        overlay: false, // Disable overlay to prevent blocking e2e tests - errors still show in terminal
      }),
    ]),
  ],
  server: {
    port: Number(process.env.FRONTEND_DEV_PORT || 5174),
    strictPort: true,
    proxy: {
      '/api': backendOrigin,
      '/logout': backendOrigin,
      '/testability': backendOrigin,
    },
  },
  optimizeDeps: {
    include: [
      'vue',
      'vue-router',
      'quill',
      'gsap',
      'marked',
      'turndown',
      'es-toolkit',
    ],
    // pdf.js must not be pre-bundled separately from pdf.worker.mjs or main/worker break (fake worker / no pages).
    exclude: ['fsevents', 'pdfjs-dist'],
    force: true
  },
  base: '/',
  build: {
    // terser drops pdf.js private field decls in the worker chunk (e.g. `#wasmUrl`),
    // which breaks module workers and fake-worker fallback in production/CI.
    minify: 'esbuild',
    cssMinify: 'lightningcss',
    reportCompressedSize: false,
    outDir: 'dist',
    chunkSizeWarningLimit: 1000,
    sourcemap: true,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('vue') || id.includes('vue-router')) {
              return 'vue-vendor';
            }
            if (id.includes('quill') || id.includes('gsap') || id.includes('marked') || id.includes('turndown')) {
              return 'ui-vendor';
            }
          }
          return undefined;
        },
        assetFileNames: ({ name }) => {
          if (name === 'main.css') return 'assets/main.css';
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
})

export default config
