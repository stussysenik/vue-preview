# Tasks: add-component-preview

Ordered Nuxt-first (the moat), with a de-risk spike gating the build.

## 0. De-risk spike (BLOCKING — do before anything else)
- [x] 0.1 Minimal Nuxt module registering a dev route `/__vitrine`
- [x] 0.2 Render one hardcoded component that calls `useFetch` via island rendering
- [x] 0.3 Confirm data resolves and auto-imports work; document any client-only gap
- [x] 0.4 Decision gate: island-only OK, or is a client-mount fallback required?
      → **client-mount dev route chosen** (strict superset of islands). See `packages/nuxt/SPIKE.md`.

## 1. Monorepo scaffold
- [x] 1.1 pnpm workspace: `packages/extension`, `packages/nuxt`, `packages/webview`
- [x] 1.2 Shared `PreviewHarness` component (centering, viewport, bg, needs-props state)
- [x] 1.3 TS/build config (tsdown for module + webview, vsce for extension)

## 2. Nuxt rendering backend (`@vitrine/nuxt`) — Priority 1
- [x] 2.1 `defineNuxtModule` registering dev-only `/__vitrine?component=<id>`
- [x] 2.2 Resolve component via Nuxt's component resolver (`components:extend` → virtual map)
- [x] 2.3 Render through the running Nuxt runtime inside `PreviewHarness`
- [x] 2.4 Wire HMR through existing `nuxi dev`
- [x] 2.5 Structured not-found state for unresolved components (`VitrineNotFound.vue`)
- [x] 2.6 Guard: endpoint registered only in development (`if (!nuxt.options.dev) return`)

## 3. VS Code extension shell
- [x] 3.1 Webview panel beside editor with embedded iframe
- [x] 3.2 Backend detection (nuxt.config → Nuxt; vite.config → Vue)
- [x] 3.3 Discoverability: title-bar icon, context menu, CodeLens, palette, shortcut
- [x] 3.4 Preview toolbar (viewport width, background, center/fill)
- [x] 3.5 Surface "needs props" state from harness (status-bar relay)
- [x] 3.6 Only offer entry points for `.vue` files

## 4. Vue rendering backend — Priority 2
- [x] 4.1 Spawn Vite dev server reusing project `vite.config` on a free port
- [x] 4.2 In-memory virtual entry that imports + mounts target SFC in `PreviewHarness`
- [x] 4.3 Vite HMR wired to the iframe
- [x] 4.4 Dispose Vite process + release port on panel close (force-close sockets)
- [x] 4.5 Filter known-incompatible (SSR-only/app-entry) plugins from virtual entry

## 5. `<preview>` block
- [x] 5.1 Vite/Nuxt transform: parse `<preview>`, mount its content when present
- [x] 5.2 Strip block from production build (custom block ignored; plugin is dev-only)
- [x] 5.3 Volar/TS plugin so the block is not flagged as an error

## 6. Validation & docs
- [x] 6.1 E2E: preview a plain Vue SFC (with and without `<preview>`)
- [x] 6.2 E2E: preview a Nuxt component using `useFetch` + an auto-imported composable
- [x] 6.3 README + one-line Nuxt install instructions
- [x] 6.4 `openspec validate add-component-preview --strict` passes
      (official CLI unpublished; equivalent strict structural check in `scripts/validate-spec.mjs`)
