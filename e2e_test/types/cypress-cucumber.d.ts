export {}

// The package's type entry (entrypoint-node) omits the DataTable its browser entry exports.
declare module '@badeball/cypress-cucumber-preprocessor' {
  export interface DataTable {
    hashes(): Record<string, string>[]
    raw(): string[][]
    rows(): string[][]
    rowsHash(): Record<string, string>
    transpose(): DataTable
  }
}

declare module '@badeball/cypress-cucumber-preprocessor/esbuild' {
  import type { PluginConfigOptions } from 'cypress'
  import type { Plugin } from 'esbuild'

  export function createEsbuildPlugin(config: PluginConfigOptions): Plugin
}
