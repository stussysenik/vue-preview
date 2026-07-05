# Change: add-component-preview

## Why

There is no maintained tool that previews a Vue/Nuxt component **inline in the editor**
the way SwiftUI's `#Preview` does. Every existing option (Storybook, Histoire, Nuxt
DevTools) is a separate browser tab and/or demands a per-component story file. For
Nuxt specifically, isolated rendering is unsolved because a component's auto-imports,
composables (`useFetch`, `useState`), and app context only exist inside a running Nuxt
runtime — so an external renderer cannot reproduce them.

This change introduces **Vitrine**: a VS Code extension that opens a preview panel
beside the code and renders the active component in isolation, with live HMR, by
borrowing the project's own build pipeline rather than reimplementing it.

## What Changes

- **NEW** VS Code extension shell: a backend-agnostic webview that embeds an
  `<iframe>` pointing at a rendering backend, plus a preview toolbar (viewport width,
  light/dark background, fill/center).
- **NEW** Discoverability surfaces (no shortcut memorization required): editor
  title-bar icon, right-click context menu item, inline CodeLens above the component,
  Command Palette entry, and a keyboard shortcut.
- **NEW** Nuxt rendering backend: `@vitrine/nuxt` module that, running inside `nuxi
  dev`, exposes a dev-only `/__vitrine` endpoint rendering any single component with
  full Nuxt context via island/server-component rendering. **(Priority 1 — the moat.)**
- **NEW** Vue rendering backend: the extension spawns a Vite dev server reusing the
  project's `vite.config`, served via an in-memory virtual entry that mounts the
  target SFC. **(Priority 2.)**
- **NEW** `<preview>` SFC block: optional one-line usage block (e.g.
  `<preview><Button label="Hi"/></preview>`) that, when present, is mounted instead of
  the bare component. Zero-config default renders the bare component.
- **NEW** "Needs props" friendly empty state when a component fails to mount due to
  missing required props (lists detected prop names; no red error wall).

## Impact

- Affected specs (all new): `preview-extension`, `nuxt-rendering`, `vue-rendering`,
  `preview-block`.
- New packages: `packages/extension`, `packages/nuxt`, `packages/webview` (shared UI).
- User install cost: plain Vue = zero-config; Nuxt = one line in `nuxt.config.ts`
  `modules`. (Accepted trade-off — Nuxt context is unreachable from outside Nuxt.)

## Out of scope (deferred to a later change)

- Live controls/args panel (introspect prop types → editable form fields).
- Non-VS-Code editors (JetBrains, web).
- Visual regression / snapshot testing.
- Multi-component gallery view.

## De-risk first

Before building the shell, spike the single riskiest unknown: render one real Nuxt
component that calls `useFetch` through the `@vitrine/nuxt` island endpoint and confirm
the data resolves. If island rendering cannot carry a component that depends on
client-only lifecycle or global plugin state, the design needs a fuller client-mount
path — find this out before investing in the UI.
