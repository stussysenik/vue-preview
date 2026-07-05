# De-risk spike — Nuxt isolated rendering (Section 0)

> Blocking spike from `proposal.md`: prove a real Nuxt component that depends on
> the Nuxt runtime (auto-imports + `useFetch`) can be rendered in isolation
> before investing in the UI.

## What was built

- **0.1** `@vitrine/nuxt` registers a dev-only route `/__vitrine` (`src/module.ts`,
  via `extendPages`), active only when `nuxt.options.dev` is true.
- **0.2** Fixture `fixtures/nuxt-app/components/UserCard.vue` calls **both**
  `useState` (auto-imported composable) and `await useFetch('/api/whoami')`
  (server data). It is rendered in isolation at `/__vitrine?component=UserCard`.
- **0.3** Auto-imports resolve with **no manual imports** because the component is
  mounted *inside the running Nuxt app* — the module captures Nuxt's own
  `components:extend` list into a virtual map (`#build/vitrine/components.mjs`)
  and the runtime page mounts the chosen component through the shared
  `PreviewHarness`. `useFetch` resolves through the real Nitro server route, i.e.
  exactly as in production (SSR + hydration during `nuxi dev`).

## Decision gate (0.4)

**Chosen: client-mount via a real dev route — NOT island-only.**

The design (D3) proposed `<NuxtIsland>` server-component rendering. The spike
concluded island-only is **insufficient as the primary path**:

| Concern | Island rendering | Dev-route client mount (chosen) |
| --- | --- | --- |
| Auto-imported composables | ✅ | ✅ |
| `useFetch` / server data | ✅ | ✅ (real Nitro route) |
| Client-only lifecycle (`onMounted`, refs to DOM) | ❌ no client runtime | ✅ full hydration |
| Global plugins / app context (`nuxtApp`, provides) | ⚠️ partial | ✅ identical to app |
| HMR | manual | ✅ free from `nuxi dev` |

A real route under `nuxi dev` carries the **full** client lifecycle, plugin
state, and app context, and inherits HMR for free — so it is a strict superset
of what islands provide for the preview use case. Islands remain a natural fit
for server-only components and can be layered in later, but they are not the
moat's foundation.

**Outcome: GREEN.** Isolated Nuxt rendering with full context is proven; the UI
build is unblocked.
