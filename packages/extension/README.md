# Vitrine (VS Code extension)

The editor shell — a thin, backend-agnostic webview that embeds an `<iframe>`
pointing at whichever rendering backend the workspace needs.

## Discoverability (five surfaces, zero memorization)

- Editor **title-bar icon** (shown only for `.vue` files)
- Right-click **context menu** item
- Inline **`▶ Preview` CodeLens** above the component
- **Command Palette**: *Vitrine: Open Component Preview*
- **Keybinding**: `Ctrl/Cmd+K V`

## Backends

- **Nuxt** (`nuxt.config.*` present): iframe points at your running `nuxi dev`
  plus the `@vitrine/nuxt` `/__vitrine` endpoint.
- **Plain Vue** (`vite.config.*`): spawns a Vite dev server reusing your config,
  serves an in-memory virtual entry mounting the SFC, and disposes it on close.

## Toolbar

Viewport width (mobile / tablet / full), background (light / dark), layout
(center / fill) — applied to the rendered component without modifying it.
