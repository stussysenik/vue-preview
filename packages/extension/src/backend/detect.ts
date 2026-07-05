import { existsSync } from 'node:fs'
import { join } from 'node:path'

export type BackendKind = 'nuxt' | 'vue' | 'none'

export interface BackendSignals {
  hasNuxtConfig: boolean
  hasViteConfig: boolean
}

/**
 * Pure backend selection: Nuxt wins when a `nuxt.config.*` is present (its
 * runtime context is the moat); plain Vue + Vite otherwise. This is the only
 * branch in the otherwise backend-agnostic client (preview-extension spec).
 */
export function selectBackend(signals: BackendSignals): BackendKind {
  if (signals.hasNuxtConfig) return 'nuxt'
  if (signals.hasViteConfig) return 'vue'
  return 'none'
}

const NUXT_CONFIGS = ['nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs']
const VITE_CONFIGS = ['vite.config.ts', 'vite.config.js', 'vite.config.mjs']

export function detectBackend(workspaceRoot: string): BackendKind {
  const has = (names: string[]) => names.some((n) => existsSync(join(workspaceRoot, n)))
  return selectBackend({
    hasNuxtConfig: has(NUXT_CONFIGS),
    hasViteConfig: has(VITE_CONFIGS),
  })
}

/** Only `.vue` files are previewable; gates every entry point. */
export function isPreviewable(fsPath: string): boolean {
  return fsPath.endsWith('.vue')
}
