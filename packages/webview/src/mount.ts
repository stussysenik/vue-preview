import { createApp, h } from 'vue'
import type { App, Component } from 'vue'
import PreviewHarness from './PreviewHarness.vue'
import './style.css'

export interface MountOptions {
  /** The target SFC to preview. */
  target: Component
  /** Display name used in status messages and the needs-props state. */
  componentName: string
  /** Optional `<preview>` block render function; mounted instead of the bare target. */
  previewRender?: () => unknown
  /** DOM element (or selector) to mount into. Defaults to `#vitrine-app`. */
  el?: string | Element
}

/**
 * Mount a component inside the shared PreviewHarness. Both backends call this
 * from their generated entry: the Vite virtual entry and the Nuxt runtime page.
 * Identical mounting → identical behavior across backends.
 */
export function mountPreview(options: MountOptions): App {
  const app = createApp({
    name: 'VitrineRoot',
    render: () =>
      h(PreviewHarness, {
        target: options.target,
        componentName: options.componentName,
        previewRender: options.previewRender,
      }),
  })
  const el = options.el ?? '#vitrine-app'
  app.mount(el)
  return app
}
