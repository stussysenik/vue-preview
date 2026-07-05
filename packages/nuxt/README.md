# @vitrine/nuxt

The Vitrine rendering backend for **Nuxt** — Priority 1, the moat.

Renders any component in isolation with the **full Nuxt runtime context**
(auto-imports, auto-imported components, composables like `useFetch`/`useState`,
plugins, app context) by running inside your `nuxi dev` server.

## Install

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@vitrine/nuxt'],
})
```

Dev-only by construction — nothing is registered in a production build.

## How it works

- Registers a dev-only page route `/__vitrine?component=<Name>` (`extendPages`).
- Captures Nuxt's own resolved component list (`components:extend`) into a virtual
  map (`#build/vitrine/components.mjs`), so any component resolves by id through
  Nuxt's resolver output.
- Mounts the chosen component inside the shared `PreviewHarness` (from
  `@vitrine/webview`), running as a real route under `nuxi dev` — so SSR data,
  client lifecycle, plugins and HMR all behave exactly as in production.
- Unknown ids return a structured not-found state, never a stack trace.

See [`SPIKE.md`](./SPIKE.md) for the de-risk write-up and the island-vs-client-mount
decision.
