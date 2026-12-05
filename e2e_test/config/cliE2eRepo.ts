/**
 * Run or bundle the Donut CLI from a repo checkout (Node only; no Cypress).
 */

import { spawnSync } from 'node:child_process'
import {
  type Dirent,
  copyFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs'
import { join } from 'node:path'
import {
  GMAIL_E2E_GOOGLE_CLIENT_ID,
  GMAIL_E2E_GOOGLE_CLIENT_SECRET,
} from './cliGmailE2eConfig'

export const CLI_BUNDLE_RELATIVE_PATH = 'cli/dist/donut-cli.bundle.mjs'

/** Subprocess `pnpm` from Cypress may inherit user config pointing at a missing project pnpmfile. */
export const CLI_E2E_PNPM_SPAWN_ENV: NodeJS.ProcessEnv = {
  pnpm_config_ignore_pnpmfile: 'true',
}

function envForDefaultE2eCliBundle(): NodeJS.ProcessEnv {
  return {
    ...process.env,
    ...CLI_E2E_PNPM_SPAWN_ENV,
    GOOGLE_CLIENT_ID: GMAIL_E2E_GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: GMAIL_E2E_GOOGLE_CLIENT_SECRET,
  }
}

function defaultCliBundleHasGmailE2eClientId(repoRoot: string): boolean {
  const bundlePath = join(repoRoot, CLI_BUNDLE_RELATIVE_PATH)
  try {
    return readFileSync(bundlePath, 'utf8').includes(GMAIL_E2E_GOOGLE_CLIENT_ID)
  } catch {
    return false
  }
}

/** Cypress install scenarios build here so version bumps do not overwrite the default bundle. */
export const CLI_E2E_INSTALL_BUNDLE_RELATIVE_PATH =
  'cli/dist/e2e-install-donut-cli.bundle.mjs'

const CLI_E2E_INSTALL_BUNDLE_OUTFILE = './dist/e2e-install-donut-cli.bundle.mjs'

export function readCliPackageVersion(repoRoot: string): string {
  const pkg = JSON.parse(
    readFileSync(join(repoRoot, 'cli/package.json'), 'utf8')
  ) as { version: string }
  return pkg.version
}

function cliE2eInstallBundleVersion(
  repoRoot: string,
  env?: NodeJS.ProcessEnv
): string {
  return (
    env?.CLI_VERSION ??
    process.env.CLI_VERSION ??
    readCliPackageVersion(repoRoot)
  )
}

function cliE2eInstallBundleCacheRelativePath(version: string): string {
  return `cli/dist/e2e-install-donut-cli-${version}.bundle.mjs`
}

/** Env: set to `1` to spawn `tsx src/index.ts` instead of the bundle (debug only). */
export const CLI_E2E_USE_TSX_ENV = 'DONUT_CLI_E2E_USE_TSX' as const

const SKIP_DIR_NAMES = new Set(['node_modules', '.git'])

/** How Cypress starts the CLI from `repoRoot` (bundle after freshness check, or tsx when opted in). */
export type CliRepoSpawn = {
  command: string
  baseArgs: string[]
}

function maxMtimeMsOfFiles(repoRoot: string, relPaths: string[]): number {
  let max = 0
  for (const rel of relPaths) {
    const p = join(repoRoot, rel)
    if (!existsSync(p)) continue
    const st = statSync(p)
    if (st.mtimeMs > max) max = st.mtimeMs
  }
  return max
}

function maxMtimeMsUnderDir(absDir: string): number {
  let max = 0
  const walk = (dir: string) => {
    let entries: Dirent[]
    try {
      entries = readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      if (SKIP_DIR_NAMES.has(e.name)) continue
      const full = join(dir, e.name)
      if (e.isDirectory()) {
        walk(full)
      } else if (e.isFile()) {
        try {
          const st = statSync(full)
          if (st.mtimeMs > max) max = st.mtimeMs
        } catch {
          /* skip broken symlinks */
        }
      }
    }
  }
  walk(absDir)
  return max
}

function cliBundleInputMaxMtimeMs(repoRoot: string): number {
  let inputMax = maxMtimeMsOfFiles(repoRoot, [
    'cli/package.json',
    'cli/tsconfig.json',
    'e2e_test/config/cliGmailE2eConfig.ts',
  ])
  for (const rel of ['cli/src', 'packages/donut-api/src'] as const) {
    const d = join(repoRoot, rel)
    if (existsSync(d)) {
      inputMax = Math.max(inputMax, maxMtimeMsUnderDir(d))
    }
  }
  return inputMax
}

/** True when `bundlePath` exists and is at least as new as CLI / donut-api sources. */
export function bundleIsAtLeastAsNewAsCliSources(
  repoRoot: string,
  bundlePath: string
): boolean {
  return (
    existsSync(bundlePath) &&
    statSync(bundlePath).mtimeMs >= cliBundleInputMaxMtimeMs(repoRoot)
  )
}

/** Rebuild `cli/dist/donut-cli.bundle.mjs` when missing or older than CLI / donut-api sources. */
export function ensureCliBundleFresh(repoRoot: string): void {
  const bundlePath = join(repoRoot, CLI_BUNDLE_RELATIVE_PATH)
  const stale = !(
    bundleIsAtLeastAsNewAsCliSources(repoRoot, bundlePath) &&
    defaultCliBundleHasGmailE2eClientId(repoRoot)
  )
  if (stale) {
    runShellCommandSync('pnpm -C cli bundle', {
      cwd: repoRoot,
      env: envForDefaultE2eCliBundle(),
    })
  }
}

export function runShellCommandSync(
  cmd: string,
  opts: { cwd?: string; env?: NodeJS.ProcessEnv } = {}
) {
  const result = spawnSync(cmd, [], {
    ...opts,
    shell: true,
    stdio: 'pipe',
    encoding: 'utf8',
  })
  if (result.stdout) console.log(result.stdout)
  if (result.stderr) console.error(result.stderr)
  if (result.status !== 0) {
    throw new Error(`Command failed with exit code ${result.status}`)
  }
}

export function bundleCliE2eInstall(repoRoot: string, env?: NodeJS.ProcessEnv) {
  const version = cliE2eInstallBundleVersion(repoRoot, env)
  const installBundle = join(repoRoot, CLI_E2E_INSTALL_BUNDLE_RELATIVE_PATH)
  const cacheBundle = join(
    repoRoot,
    cliE2eInstallBundleCacheRelativePath(version)
  )
  if (bundleIsAtLeastAsNewAsCliSources(repoRoot, cacheBundle)) {
    copyFileSync(cacheBundle, installBundle)
    return
  }
  runShellCommandSync('pnpm -C cli bundle', {
    cwd: repoRoot,
    env: {
      ...process.env,
      ...CLI_E2E_PNPM_SPAWN_ENV,
      ...env,
      CLI_BUNDLE_OUTFILE: CLI_E2E_INSTALL_BUNDLE_OUTFILE,
      CLI_VERSION: version,
    },
  })
  if (!existsSync(installBundle)) {
    throw new Error(
      `Missing E2E install CLI bundle at ${installBundle} after pnpm -C cli bundle`
    )
  }
  copyFileSync(installBundle, cacheBundle)
}

export function cliRepoSpawnFromRoot(repoRoot: string): CliRepoSpawn {
  if (process.env[CLI_E2E_USE_TSX_ENV] === '1') {
    return {
      command: 'pnpm',
      baseArgs: ['-C', join(repoRoot, 'cli'), 'exec', 'tsx', 'src/index.ts'],
    }
  }
  ensureCliBundleFresh(repoRoot)
  return {
    command: process.execPath,
    baseArgs: [join(repoRoot, CLI_BUNDLE_RELATIVE_PATH)],
  }
}
