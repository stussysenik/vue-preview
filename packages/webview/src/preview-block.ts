import { compileTemplate, parse } from '@vue/compiler-sfc'

/**
 * Pure parsing of the optional `<preview>` SFC block. The block is a custom SFC
 * block whose body is example markup for the component (the SwiftUI `#Preview`
 * analog), e.g. `<preview><Button label="Hi" /></preview>`.
 */

export interface PreviewBlock {
  content: string
  /** Byte offset of the block's content within the file (for sourcemaps). */
  loc: { start: number; end: number }
}

/** Find the first `<preview>` custom block in an SFC source, or `null`. */
export function extractPreviewBlock(source: string): PreviewBlock | null {
  const { descriptor } = parse(source)
  const block = descriptor.customBlocks.find((b) => b.type === 'preview')
  if (!block) return null
  return {
    content: block.content,
    loc: { start: block.loc.start.offset, end: block.loc.end.offset },
  }
}

/** Does this SFC carry a `<preview>` block? Cheap check used by the harness wiring. */
export function hasPreviewBlock(source: string): boolean {
  return extractPreviewBlock(source) !== null
}

/**
 * Compile a `<preview>` block into a JS module that attaches a render function
 * to the host component as `__vitrinePreview`. `@vitejs/plugin-vue` auto-imports
 * every custom block and, when its default export is a function, calls it with
 * the component — so wiring is automatic.
 *
 * Inside the block, the component itself is referenceable by its PascalCase name
 * (the harness registers it globally when a preview block is present).
 */
export function compilePreviewBlock(
  source: string,
  filename: string,
  componentName: string,
): string | null {
  const block = extractPreviewBlock(source)
  if (!block) return null

  const { code } = compileTemplate({
    source: block.content,
    filename,
    id: `vitrine-preview-${componentName}`,
    // Compile as a self-contained render module we can re-export.
    compilerOptions: { mode: 'module' },
  })

  return [
    code,
    '',
    '// Attach the compiled preview render to the host component.',
    'export default (component) => {',
    '  if (component && typeof component === "object") {',
    '    component.__vitrinePreview = render',
    '  }',
    '}',
  ].join('\n')
}
