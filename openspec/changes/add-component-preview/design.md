# Design: add-component-preview

## Architecture overview

```
┌─────────────────────────── VS Code ───────────────────────────┐
│  Editor (Button.vue)                Webview panel (Vitrine)    │
│  ┌──────────────────┐               ┌───────────────────────┐ │
│  │ ▶ Preview (lens)  │  triggers ──▶ │  toolbar (vw / bg)    │ │
│  │  title-bar icon   │               │  ┌──────────────────┐ │ │
│  │  context menu     │               │  │  <iframe src=…>  │ │ │
│  └──────────────────┘               │  └──────────────────┘ │ │
└───────────────────────────────────────────┼──────────────────┘
                                             │
                  ┌──────────────────────────┴──────────────────────────┐
                  │ backend = which dev server the iframe points at      │
        ┌─────────┴──────────┐                          ┌────────────────┴─────────┐
        │  VUE: spawned Vite  │                          │  NUXT: @vitrine/nuxt      │
        │  reuse vite.config  │                          │  inside user's nuxi dev   │
        │  virtual entry mts  │                          │  /__vitrine island route  │
        │  SFC → mount        │                          │  full Nuxt context        │
        └─────────────────────┘                          └───────────────────────────┘
```

The extension is a **thin, backend-agnostic iframe client**. The only branch is which
URL the iframe loads. Toolbar, `<preview>` convention, "needs props" state, and HMR
behavior are identical across backends.

## Key decisions (settled during design review)

### D1 — Reuse the project's build; never reimplement
Rationale: every dead preview tool drifted from how the app actually compiles. Vite
config (Vue) and Nuxt Kit (Nuxt) stay the single source of truth. We add a virtual
entry / dev route, nothing more.

### D2 — Nuxt context requires being inside Nuxt → ship a Nuxt module
A component's auto-imports/composables/app-context exist only in a running Nuxt
runtime. Therefore the Nuxt backend is a **Nuxt module** registered in
`nuxt.config.ts`, not external tooling. Consequence: Nuxt install is one line, not
zero-config. This is non-negotiable and is the accepted price of admission. (Same
approach as `@storybook-vue/nuxt` and Nuxt DevTools.)

### D3 — Render Nuxt components via island/server-component rendering
Reuse the `<NuxtIsland>` mechanism so server composables actually run as in
production. Flagged risk: components depending on client-only lifecycle or global
plugin state may need a client-side mount fallback — see de-risk spike (proposal).

### D4 — Vue backend uses an in-memory virtual entry module
A Vite virtual module (never written to disk) imports the target SFC and mounts it
inside a `PreviewHarness` wrapper. HMR is Vite's own — we write none of it.

### D5 — Props model: zero-config default + optional `<preview>` block
Open file → render bare component instantly (the magic). For props/variants, author a
one-line `<preview>` block in the SFC (SwiftUI `#Preview` analog). Live controls panel
deferred to v2 — it is the highest-effort, highest-uncertainty piece (TS prop-type
inference) and would block the moat.

### D6 — Discoverability: five surfaces, zero memorization
Title-bar icon (primary, shown only for `.vue` files) + context menu + inline CodeLens
+ Command Palette + keyboard shortcut. A shortcut alone is not discoverable.

### D7 — PreviewHarness owns the chrome, not the component
Centering, viewport width, background, and the "needs props" fallback live in a wrapper
component shared by both backends, so the previewed component stays untouched.

## Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Nuxt island can't carry client-only / plugin-state components | High | De-risk spike before UI; design a client-mount fallback path |
| `<preview>` block flagged as error by Volar/TS | Medium | Ship a small Volar/TS plugin to register the block grammar |
| Reusing project `vite.config` pulls in SSR-only or app-entry plugins | Medium | Filter/override known-incompatible plugins in the virtual entry layer |
| Spawned Vite port conflicts / lifecycle leaks | Low | Track child process, pick free port, dispose on panel close |

## Open questions (resolve during build, not blocking the spec)

- Exact `<preview>` block syntax: child SFC template vs. a `definePreview()` macro.
- Whether to auto-detect required props for the empty state via compiler metadata or
  runtime mount failure.
