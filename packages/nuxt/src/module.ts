import {
  addComponent,
  addTemplate,
  addVitePlugin,
  createResolver,
  defineNuxtModule,
  extendPages,
} from '@nuxt/kit'
import { consola } from 'consola'
import { vitrinePreviewBlock } from '@vitrine/webview/vite-preview-block'
import type { Component as NuxtComponent } from '@nuxt/schema'

export interface ModuleOptions {
  /** Route the preview page is mounted at. */
  route?: string
  /** Exclude node_modules / library components from the resolvable set. */
  excludeNodeModules?: boolean
}

const logger = consola.withTag('vitrine')

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@vitrine/nuxt',
    configKey: 'vitrine',
    compatibility: { nuxt: '>=3.0.0' },
  },
  defaults: {
    route: '/__vitrine',
    excludeNodeModules: true,
  },
  setup(options, nuxt) {
    // Dev-only by construction: nothing is registered for a production build, so
    // the preview endpoint can never ship (nuxt-rendering spec: dev-only guard).
    if (!nuxt.options.dev) {
      return
    }

    const { resolve } = createResolver(import.meta.url)
    const route = options.route ?? '/__vitrine'

    // The runtime page and the harness consume @vitrine/webview from source.
    nuxt.options.build.transpile.push('@vitrine/webview')

    // The shared <preview> block transform — identical behavior across backends.
    addVitePlugin(vitrinePreviewBlock())

    // Capture every component Nuxt itself resolved, then expose them as a virtual
    // map so the preview page can mount any one by id using Nuxt's own resolver
    // output (nuxt-rendering spec: "via Nuxt's own component resolver").
    let components: NuxtComponent[] = []
    nuxt.hook('components:extend', (list) => {
      components = list
    })

    addTemplate({
      filename: 'vitrine/components.mjs',
      write: true,
      getContents: () => {
        const seen = new Set<string>()
        const entries: string[] = []
        for (const c of components) {
          if (!c.filePath || !c.pascalName) continue
          if (options.excludeNodeModules && c.filePath.includes('node_modules')) continue
          if (seen.has(c.pascalName)) continue
          seen.add(c.pascalName)
          entries.push(
            `  ${JSON.stringify(c.pascalName)}: () => import(${JSON.stringify(c.filePath)}),`,
          )
        }
        return [
          '// Lazy loaders keyed by the name Nuxt\'s own resolver produced. Loading a',
          '// module also runs the <preview> block side-effect, attaching',
          '// __vitrinePreview to its default export.',
          'export const loaders = {',
          ...entries,
          '}',
          'export const componentNames = Object.keys(loaders)',
        ].join('\n')
      },
    })

    addComponent({
      name: 'VitrineNotFound',
      filePath: resolve('./runtime/components/VitrineNotFound.vue'),
    })

    // Register the dev-only preview route. nuxi dev serves it with full HMR.
    extendPages((pages) => {
      pages.unshift({
        name: 'vitrine-preview',
        path: route,
        file: resolve('./runtime/pages/vitrine.vue'),
      })
    })

    logger.success(`Vitrine preview available at ${route}?component=<Name> (dev only)`)
  },
})
