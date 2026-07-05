import { defineConfig } from 'tsdown'

// Build only the Node-safe / build-time surfaces. The Vue chrome
// (PreviewHarness.vue, mount.ts, index.ts) is exported from source and compiled
// by the consuming Vite/Nuxt backend, which already owns a Vue pipeline.
export default defineConfig({
  entry: [
    'src/node.ts',
    'src/preview-block.ts',
    'src/vite-preview-block.ts',
    'src/volar-preview-block.ts',
  ],
  format: ['esm'],
  dts: true,
  clean: true,
  outExtensions: () => ({ js: '.js' }),
  external: ['vue', 'vite', '@vue/compiler-sfc', '@vue/language-core'],
})
