# Spec delta: vue-rendering

> Priority 2 — the easy path. Broadens reach to plain Vue + Vite projects.

## ADDED Requirements

### Requirement: Reuse the project's Vite config
The Vue rendering backend SHALL spawn a Vite dev server that reuses the project's own
`vite.config`, so plugins, aliases, CSS/PostCSS, and Tailwind behave identically to the
app build.

#### Scenario: Aliased import in a component
- **WHEN** a previewed component imports via a project alias (e.g. `@/lib/x`)
- **THEN** the alias SHALL resolve using the project's Vite config

### Requirement: Virtual entry mount
The backend SHALL serve an in-memory virtual entry module that imports the target SFC
and mounts it inside the `PreviewHarness`, without writing any file to the project.

#### Scenario: Preview a standalone SFC
- **WHEN** the user previews a `.vue` file with no required props
- **THEN** the virtual entry SHALL mount the component inside `PreviewHarness`
- **AND** no file SHALL be added to the user's project

### Requirement: Vite HMR
The backend SHALL use Vite's HMR so edits patch the running preview without a full
remount where possible.

#### Scenario: Edit during preview
- **WHEN** the SFC is edited while the preview is open
- **THEN** the preview SHALL update via Vite HMR

### Requirement: Dev server lifecycle
The spawned Vite server SHALL bind to a free port and SHALL be disposed when the
preview panel closes.

#### Scenario: Close the panel
- **WHEN** the preview panel is closed
- **THEN** the spawned Vite process SHALL be terminated and its port released
