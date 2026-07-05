import { defineConfig } from 'tsdown'

// VS Code loads CommonJS from `main`. Bundle the extension host code to a single
// .cjs, keeping `vscode` (provided by the host) and `vite` (resolved from the
// user's project at runtime) external.
export default defineConfig({
  entry: { extension: 'src/extension.ts' },
  format: ['cjs'],
  outExtensions: () => ({ js: '.cjs' }),
  dts: false,
  clean: true,
  external: ['vscode', 'vite'],
})
