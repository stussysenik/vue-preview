import type { Plugin } from 'vite'
import { compilePreviewBlock } from './preview-block'

const PREVIEW_QUERY_RE = /[?&]vue&type=preview/

/** Derive the PascalCase component name from a `.vue` file path. */
export function componentNameFromPath(id: string): string {
  const base = id.replace(/\\/g, '/').split('/').pop() ?? 'Component'
  const stem = base.replace(/\.vue(\?.*)?$/, '')
  return stem
    .split(/[-_\s]+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('')
}

/**
 * Vite plugin that turns the `<preview>` custom block into a render function
 * bound to the host component. Shared by both backends so `<preview>` behaves
 * identically. Intended for the dev/preview pipeline only — a normal production
 * build (which does not include this plugin) leaves the block ignored by
 * `@vitejs/plugin-vue`, so it never ships.
 */
export function vitrinePreviewBlock(): Plugin {
  const sources = new Map<string, string>()

  return {
    name: 'vitrine:preview-block',
    enforce: 'pre',

    transform(code, id) {
      // Cache raw .vue sources so the block sub-request can recompile from them.
      if (id.endsWith('.vue') && !id.includes('?')) {
        sources.set(id, code)
      }
      return null
    },

    load(id) {
      if (!PREVIEW_QUERY_RE.test(id)) return null
      const filename = id.split('?')[0]
      const source = sources.get(filename)
      if (!source) return null
      return compilePreviewBlock(source, filename, componentNameFromPath(filename))
    },
  }
}
