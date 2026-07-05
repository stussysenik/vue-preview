import { createRequire } from 'node:module'
import { dirname, resolve as resolvePath } from 'node:path'
import type { Plugin, ViteDevServer } from 'vite'
import { vitrinePreviewBlock } from '@vitrine/webview/vite-preview-block'
import { componentNameFromPath } from './componentName'

/** Plugins that assume a full app entry / SSR pipeline and break an isolated mount. */
const INCOMPATIBLE_PLUGIN_NAMES = [
  'vite-plugin-vue-layouts',
  'vite-plugin-pages',
  'vite-ssr',
  'vite-plugin-ssr',
  'vike',
  '@vitejs/plugin-legacy',
]

export interface ViteBackendHandle {
  url: string
  /** Switch the preview to a different component file without restarting Vite. */
  setComponent(fsPath: string): string
  dispose(): Promise<void>
}

export interface ViteBackendOptions {
  projectRoot: string
  /** Absolute path to the shipped @vitrine/webview package (aliased into the user's Vite). */
  webviewPath: string
  /** Initial component file to preview. */
  componentPath: string
  port?: number
}

const ENTRY_ID = 'virtual:vitrine-entry'
const RESOLVED_ENTRY = '\0' + ENTRY_ID

/**
 * Spawn a Vite dev server that reuses the project's own `vite.config` (so
 * plugins, aliases, CSS/PostCSS, Tailwind all behave identically to the app) and
 * serves an in-memory virtual entry that mounts the target SFC inside the shared
 * PreviewHarness. No file is ever written to the user's project.
 */
export async function startViteBackend(
  options: ViteBackendOptions,
): Promise<ViteBackendHandle> {
  const { projectRoot, webviewPath } = options
  let currentComponent = options.componentPath

  // Resolve the *project's own* Vite, not ours — single source of truth (D1).
  const projectRequire = createRequire(resolvePath(projectRoot, 'noop.js'))
  let vite: typeof import('vite')
  try {
    vite = projectRequire('vite')
  } catch {
    vite = await import('vite')
  }

  const server: ViteDevServer = await vite.createServer({
    root: projectRoot,
    // configFile omitted → Vite auto-loads the project's own vite.config from
    // root. We only layer our preview plugins and a webview alias on top (D1).
    plugins: [virtualEntryPlugin(() => currentComponent), vitrinePreviewBlock()],
    resolve: {
      alias: {
        // The webview package lives in the extension, not the user's node_modules.
        '@vitrine/webview': webviewPath,
      },
    },
    server: {
      port: options.port && options.port > 0 ? options.port : undefined,
      fs: { allow: [projectRoot, dirname(webviewPath), webviewPath] },
    },
    // Strip plugins that assume a full app/SSR entry (vue-rendering 4.5).
    // Applied via a config hook below.
    optimizeDeps: { entries: [] },
  })

  filterIncompatiblePlugins(server)

  await server.listen()
  const resolved = server.resolvedUrls?.local?.[0] ?? `http://localhost:${server.config.server.port}`
  const base = resolved.replace(/\/$/, '')

  return {
    url: `${base}/__vitrine/`,
    setComponent(fsPath: string) {
      currentComponent = fsPath
      // Invalidate the virtual entry so the iframe reload picks the new target.
      const mod = server.moduleGraph.getModuleById(RESOLVED_ENTRY)
      if (mod) server.moduleGraph.invalidateModule(mod)
      return `${base}/__vitrine/`
    },
    async dispose() {
      // Vite's server.close() can hang on keep-alive sockets, which would leak
      // the port. Force connections shut and bound the wait (vue-rendering 4.4).
      try {
        server.ws.close()
      } catch {
        /* already closed */
      }
      ;(server.httpServer as { closeAllConnections?: () => void } | null)?.closeAllConnections?.()
      await Promise.race([
        server.close(),
        new Promise<void>((resolve) => setTimeout(resolve, 3000)),
      ])
    },
  }
}

/** Remove known-incompatible plugins from the resolved plugin pipeline. */
function filterIncompatiblePlugins(server: ViteDevServer): void {
  const plugins = server.config.plugins as Plugin[]
  for (let i = plugins.length - 1; i >= 0; i--) {
    if (INCOMPATIBLE_PLUGIN_NAMES.some((n) => plugins[i]?.name?.includes(n))) {
      // The plugin array is frozen on the resolved config in some Vite versions;
      // best-effort neutralize by clearing its hooks.
      try {
        ;(plugins as Plugin[]).splice(i, 1)
      } catch {
        /* ignore — frozen config */
      }
    }
  }
}

/**
 * Virtual entry + index.html. The entry imports the target SFC and mounts it in
 * the PreviewHarness; `__vitrinePreview` (from a `<preview>` block, if any) is
 * forwarded so the block renders instead of the bare component.
 */
function virtualEntryPlugin(getComponent: () => string): Plugin {
  return {
    name: 'vitrine:virtual-entry',
    enforce: 'pre',
    resolveId(id) {
      if (id === ENTRY_ID || id === '/' + ENTRY_ID) return RESOLVED_ENTRY
    },
    load(id) {
      if (id !== RESOLVED_ENTRY) return null
      const file = getComponent().replace(/\\/g, '/')
      const name = componentNameFromPath(file)
      return [
        // '@vitrine/webview' is aliased to the shipped package root in resolve.alias.
        `import { mountPreview } from '@vitrine/webview'`,
        `import target from ${JSON.stringify(file)}`,
        `mountPreview({`,
        `  target,`,
        `  componentName: ${JSON.stringify(name)},`,
        `  previewRender: target.__vitrinePreview,`,
        `})`,
        `if (import.meta.hot) import.meta.hot.accept()`,
      ].join('\n')
    },
    configureServer(server) {
      // Serve the preview document at /__vitrine/.
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith('/__vitrine')) return next()
        const html = [
          '<!doctype html>',
          '<html><head><meta charset="utf-8" />',
          '<title>Vitrine Preview</title></head>',
          '<body><div id="vitrine-app"></div>',
          `<script type="module" src="/@id/__x00__${ENTRY_ID}"></script>`,
          '</body></html>',
        ].join('')
        server
          .transformIndexHtml(req.url, html)
          .then((out) => {
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html')
            res.end(out)
          })
          .catch(next)
      })
    },
  }
}
