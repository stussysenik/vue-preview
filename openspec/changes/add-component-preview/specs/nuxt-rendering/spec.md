# Spec delta: nuxt-rendering

> Priority 1 — the moat. This is the capability that does not exist in maintained form
> today.

## ADDED Requirements

### Requirement: Nuxt module install
The Nuxt rendering backend SHALL be delivered as a Nuxt module (`@vitrine/nuxt`) added
to `modules` in `nuxt.config.ts`, and SHALL be active only in development.

#### Scenario: Module registered
- **WHEN** `@vitrine/nuxt` is listed in `nuxt.config.ts` modules and `nuxi dev` runs
- **THEN** the module SHALL register its dev-only preview endpoint
- **AND** in production builds the endpoint SHALL NOT be registered

### Requirement: Render a component with full Nuxt context
The module SHALL render any requested component inside the running Nuxt runtime so that
auto-imports, auto-imported components, and composables resolve as they do in the app.

#### Scenario: Component using an auto-imported composable
- **WHEN** a previewed component calls an auto-imported composable (e.g. `useState`)
- **THEN** the composable SHALL resolve without manual imports
- **AND** the component SHALL render

#### Scenario: Component using server data
- **WHEN** a previewed component calls `useFetch`/`useAsyncData`
- **THEN** the data SHALL resolve through the Nuxt runtime as in production

### Requirement: Component selection endpoint
The module SHALL expose a dev endpoint (e.g. `/__vitrine?component=<id>`) that resolves
the requested component via Nuxt's own component resolver and renders it in isolation.

#### Scenario: Resolve by component identifier
- **WHEN** the endpoint is requested with a valid component identifier
- **THEN** the module SHALL render that component using Nuxt's resolver
- **AND** SHALL apply the `PreviewHarness` chrome around it

#### Scenario: Unknown component
- **WHEN** the endpoint is requested with an identifier Nuxt cannot resolve
- **THEN** the endpoint SHALL return a structured not-found state, not a stack trace

### Requirement: Hot reload via Nuxt dev
The Nuxt backend SHALL rely on the existing `nuxi dev` HMR pipeline for live updates.

#### Scenario: Edit a Nuxt component
- **WHEN** the component source changes during `nuxi dev`
- **THEN** the preview SHALL update via Nuxt's own HMR
