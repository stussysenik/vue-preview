# Vitrine

> A SwiftUI-`#Preview`-style isolated component preview for **Vue & Nuxt**, living
> inside your editor as a side panel.

Open a `.vue` file, hit preview, and the component renders in isolation beside the
code with live hot-reload — **zero config for plain Vue, one line for Nuxt**.
Vitrine never reimplements the build: it borrows the project's own Vite config
(Vue) or runs inside `nuxi dev` (Nuxt), so a component renders exactly as it ships.

## Why

Every existing option (Storybook, Histoire, Nuxt DevTools) is a separate browser
tab and/or wants a per-component story file. And for Nuxt, isolated rendering was
effectively unsolved: a component's auto-imports, composables (`useFetch`,
`useState`) and app context only exist **inside a running Nuxt runtime**. Vitrine
closes that gap.

## Packages

| Package | What it is |
| --- | --- |
| [`vitrine`](packages/extension) | The VS Code extension — a backend-agnostic webview that embeds an `<iframe>` plus a preview toolbar and five discoverability surfaces. |
| [`@vitrine/nuxt`](packages/nuxt) | **Priority 1 — the moat.** A Nuxt module that renders any component with full Nuxt context via a dev-only `/__vitrine` route. |
| [`@vitrine/webview`](packages/webview) | Shared chrome: the `PreviewHarness` component, host↔iframe protocol, the `<preview>` block transform, and a Volar plugin. |

## Install

### Plain Vue + Vite — zero config

Install the **Vitrine** VS Code extension. Open any `.vue` file → `▶ Preview`.
The extension spawns a Vite dev server that reuses your `vite.config` (plugins,
aliases, CSS, Tailwind all behave identically) and mounts your component in
isolation. No files are added to your project.

### Nuxt — one line

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@vitrine/nuxt'], // dev-only; never registered in production builds
})
```

```bash
pnpm add -D @vitrine/nuxt
```

That single line is the accepted price of admission: Nuxt's runtime context is
unreachable from outside Nuxt, so the backend must be a Nuxt module (same as
`@storybook-vue/nuxt` and Nuxt DevTools). With `nuxi dev` running, open a `.vue`
file in the editor and preview — the component renders with auto-imports,
composables, server data, plugins and app context all live.

## The `<preview>` block

Bare components render with zero config. To supply props or compose example usage,
add a one-line `<preview>` block (the SwiftUI `#Preview` analog):

```vue
<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template><button>{{ label }}</button></template>

<preview>
  <Button label="Hi" />
</preview>
```

When present, the block is mounted instead of the bare component. It is a custom
SFC block: ignored by the production build (it never ships), and recognized by Vue
editor tooling. For full editor support add the Volar plugin:

```jsonc
// tsconfig.json
{ "vueCompilerOptions": { "plugins": ["@vitrine/webview/volar"] } }
```

If a component declares required props and you supply no `<preview>` block, the
preview shows a friendly **"needs props"** state listing the missing names — never
a red error wall.

## Toolbar

Each preview has a backend-agnostic toolbar: viewport width (mobile / tablet /
full), background (light / dark), and layout (center / fill). Controls apply to the
rendered component's container without modifying the component.

## Develop

```bash
pnpm install
pnpm build         # build all packages
pnpm test          # unit + E2E (boots a real Vite backend against the fixture)
pnpm typecheck
pnpm validate      # structural check of the OpenSpec change
```

The `fixtures/` directory holds a plain-Vue app and a Nuxt app used by the E2E
tests. To see the Nuxt moat by hand:

```bash
cd fixtures/nuxt-app && pnpm dev
# open http://localhost:3000/__vitrine?component=UserCard
```

## Architecture

The extension is a thin iframe client; the only branch is which URL the iframe
loads. Toolbar, `<preview>` handling, the "needs props" state, and HMR are
identical across both backends. See [`openspec/changes/add-component-preview`](openspec/changes/add-component-preview)
for the full proposal, design decisions, and the de-risk spike write-up.
