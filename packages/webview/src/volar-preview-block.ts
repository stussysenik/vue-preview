import type { VueLanguagePlugin } from '@vue/language-core'

/**
 * Vue (Volar) language plugin that teaches the editor about the `<preview>`
 * custom block: it is surfaced as embedded HTML so it gets markup highlighting
 * and — crucially — is never reported as a syntax/type error (preview-block spec).
 *
 * Enable in a project's tsconfig:
 *
 *   { "vueCompilerOptions": { "plugins": ["@vitrine/webview/volar"] } }
 */
const plugin: VueLanguagePlugin = () => ({
  version: 2.1,
  getEmbeddedCodes(_fileName, sfc) {
    const blocks = sfc.customBlocks.filter((b) => b.type === 'preview')
    return blocks.map((_, i) => ({ id: `preview_${i}`, lang: 'html' }))
  },
  resolveEmbeddedCode(_fileName, sfc, embeddedCode) {
    const match = /^preview_(\d+)$/.exec(embeddedCode.id)
    if (!match) return
    const block = sfc.customBlocks.filter((b) => b.type === 'preview')[Number(match[1])]
    if (!block) return
    embeddedCode.content.push([
      block.content,
      block.name,
      0,
      {
        verification: false,
        completion: true,
        semantic: true,
        navigation: true,
        structure: true,
        format: true,
      },
    ])
  },
})

export default plugin
