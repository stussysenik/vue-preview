import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { startViteBackend, type ViteBackendHandle } from '../src/backend/viteBackend'

// E2E (tasks 4.x + 6.1): boot the real Vue rendering backend against the plain
// Vue + Vite fixture and confirm the virtual entry mounts the SFC, the project
// alias resolves, and the <preview> block compiles in-server.
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../fixtures/vue-app')
const webviewPath = resolve(here, '../dist/webview')
const badge = resolve(root, 'src/components/Badge.vue')

let handle: ViteBackendHandle

describe('Vite backend E2E', () => {
  beforeAll(async () => {
    handle = await startViteBackend({ projectRoot: root, webviewPath, componentPath: badge })
  }, 60_000)

  afterAll(async () => {
    await handle?.dispose()
  }, 30_000)

  it('serves the preview document with the harness mount point', async () => {
    const res = await fetch(handle.url)
    expect(res.status).toBe(200)
    const html = await res.text()
    expect(html).toContain('id="vitrine-app"')
    expect(html).toContain('virtual:vitrine-entry')
  })

  it('transforms the virtual entry to import the target SFC and PreviewHarness', async () => {
    const base = handle.url.replace(/\/__vitrine\/$/, '')
    const res = await fetch(`${base}/@id/__x00__virtual:vitrine-entry`)
    expect(res.status).toBe(200)
    const code = await res.text()
    expect(code).toContain('Badge.vue')
    expect(code).toContain('mountPreview')
    // previewRender is forwarded so a <preview> block renders instead of bare.
    expect(code).toContain('__vitrinePreview')
  })

  it('compiles the target SFC (alias @/lib/theme resolves via project config)', async () => {
    const res = await fetch(`${handle.url.replace(/\/__vitrine\/$/, '')}/src/components/Badge.vue`)
    expect(res.status).toBe(200)
    const code = await res.text()
    // Vue SFC compiled to JS — render export present, no raw <template>.
    expect(code).toContain('export default')
    expect(code).not.toContain('<template>')
  })

  it('switches component without restarting the server', () => {
    const url = handle.setComponent(resolve(root, 'src/components/Plain.vue'))
    expect(url).toContain('/__vitrine/')
  })
})
