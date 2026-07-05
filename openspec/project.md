# Project: Vitrine

> Working name — a SwiftUI-Preview-style isolated component preview for Vue & Nuxt,
> living inside your editor as a side panel. Rename later if desired.

## Purpose

Render a single Vue/Nuxt component in isolation, inside the editor, with zero or
near-zero config and live hot-reload. Closes the one genuine gap in the ecosystem:
an **inline, in-editor** preview that **understands Nuxt's runtime** (auto-imports,
composables, app context, islands). Existing tools (Storybook, Histoire, Nuxt
DevTools) all run as a separate browser tab and/or require per-component story files.

## Founding ethos

**Never reimplement the build — borrow the project's own.** We do not resolve
modules, transform SFCs, or guess at aliases. Vite (plain Vue) and Nuxt Kit (Nuxt)
remain the single source of truth for how a component compiles and runs. We own only
the thin shell: the editor surfaces and the preview chrome. If the project's own
toolchain compiles it, we render it identically — nothing to drift.

## Stack

- VS Code extension (TypeScript) — the editor shell + webview client.
- Vite — rendering backend for plain Vue + Vite projects (reuses project `vite.config`).
- Nuxt module (`@vitrine/nuxt`, Nuxt Kit) — rendering backend for Nuxt projects,
  running inside the user's `nuxi dev` to inherit full runtime context.
- Vue 3, Vite 5+, Nuxt 3/4.

## Scope priorities

1. **Nuxt first** — the real moat. Hardest path; most of the value.
2. **Plain Vue + Vite second** — the easy path; broadens reach.
3. Controls/args panel — explicitly v2, out of initial scope.

## Conventions

- Package manager: pnpm. Monorepo (extension + nuxt module + shared webview).
- The VS Code extension is a thin, backend-agnostic iframe client. Backend choice
  (spawned Vite vs. user's Nuxt dev server) is the only branch in the client.
- A `<preview>` custom SFC block is the opt-in escape hatch for supplying props/usage.
