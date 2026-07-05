// Ships the @vitrine/webview *source* (PreviewHarness.vue, mount.ts, style.css)
// inside the extension so the spawned Vite can alias `@vitrine/webview` to it.
// The user's project node_modules never contains our package, so we carry it.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const webviewRoot = join(here, '..', '..', 'webview')
const dest = join(here, '..', 'dist', 'webview')

await mkdir(dest, { recursive: true })
await cp(join(webviewRoot, 'src'), join(dest, 'src'), { recursive: true })

// Trim the package.json to the source-facing exports the alias relies on.
const pkg = JSON.parse(await readFile(join(webviewRoot, 'package.json'), 'utf8'))
const shipped = {
  name: pkg.name,
  version: pkg.version,
  type: 'module',
  exports: {
    '.': './src/index.ts',
    './PreviewHarness.vue': './src/PreviewHarness.vue',
    './style.css': './src/style.css',
  },
}
await writeFile(join(dest, 'package.json'), JSON.stringify(shipped, null, 2))
console.log('[vitrine] bundled @vitrine/webview source into dist/webview')
