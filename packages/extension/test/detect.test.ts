import { describe, expect, it } from 'vitest'
import { isPreviewable, selectBackend } from '../src/backend/detect'

describe('selectBackend', () => {
  it('prefers Nuxt when nuxt.config is present (the moat)', () => {
    expect(selectBackend({ hasNuxtConfig: true, hasViteConfig: true })).toBe('nuxt')
    expect(selectBackend({ hasNuxtConfig: true, hasViteConfig: false })).toBe('nuxt')
  })

  it('falls back to plain Vue + Vite', () => {
    expect(selectBackend({ hasNuxtConfig: false, hasViteConfig: true })).toBe('vue')
  })

  it('reports none when neither config exists', () => {
    expect(selectBackend({ hasNuxtConfig: false, hasViteConfig: false })).toBe('none')
  })
})

describe('isPreviewable', () => {
  it('only allows .vue files', () => {
    expect(isPreviewable('/a/Button.vue')).toBe(true)
    expect(isPreviewable('/a/index.ts')).toBe(false)
    expect(isPreviewable('/a/styles.css')).toBe(false)
  })
})
