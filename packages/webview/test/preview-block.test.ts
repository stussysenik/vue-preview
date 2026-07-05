import { describe, expect, it } from 'vitest'
import {
  compilePreviewBlock,
  extractPreviewBlock,
  hasPreviewBlock,
} from '../src/preview-block'
import { componentNameFromPath } from '../src/vite-preview-block'

const SFC_WITH_BLOCK = `
<script setup lang="ts">
defineProps<{ label: string }>()
</script>
<template><button>{{ label }}</button></template>
<preview>
  <Button label="Hi" />
</preview>
`

const SFC_NO_BLOCK = `
<template><button /></template>
`

describe('preview block parsing', () => {
  it('detects and extracts a <preview> block', () => {
    expect(hasPreviewBlock(SFC_WITH_BLOCK)).toBe(true)
    const block = extractPreviewBlock(SFC_WITH_BLOCK)
    expect(block?.content).toContain('<Button label="Hi" />')
  })

  it('returns null when absent (zero-config default)', () => {
    expect(hasPreviewBlock(SFC_NO_BLOCK)).toBe(false)
    expect(extractPreviewBlock(SFC_NO_BLOCK)).toBeNull()
  })

  it('compiles a block to a module that attaches __vitrinePreview', () => {
    const code = compilePreviewBlock(SFC_WITH_BLOCK, 'Button.vue', 'Button')
    expect(code).toContain('export function render')
    expect(code).toContain('__vitrinePreview')
    expect(code).toContain('export default')
  })

  it('returns null compiling a file without a block', () => {
    expect(compilePreviewBlock(SFC_NO_BLOCK, 'X.vue', 'X')).toBeNull()
  })
})

describe('componentNameFromPath', () => {
  it('pascalizes file stems', () => {
    expect(componentNameFromPath('/a/b/user-card.vue')).toBe('UserCard')
    expect(componentNameFromPath('Button.vue')).toBe('Button')
    expect(componentNameFromPath('/x/my_widget.vue?vue&type=preview')).toBe('MyWidget')
  })
})
