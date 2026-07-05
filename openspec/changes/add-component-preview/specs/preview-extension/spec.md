# Spec delta: preview-extension

## ADDED Requirements

### Requirement: Preview panel beside the editor
The extension SHALL open a webview panel beside the active editor that embeds an
`<iframe>` rendering the active component, mirroring the placement of the built-in
Markdown preview.

#### Scenario: Open preview for an SFC
- **WHEN** the user triggers the preview command on a `.vue` file
- **THEN** a webview panel opens to the side
- **AND** the panel's iframe loads the rendering backend URL for that component

#### Scenario: Non-Vue file
- **WHEN** the active file is not a `.vue` SFC
- **THEN** the preview entry points SHALL NOT be offered for that file

### Requirement: Discoverable entry points without shortcut memorization
The extension SHALL expose the preview action through at least: an editor title-bar
icon, a right-click context menu item, an inline CodeLens above the component, a
Command Palette command, and a configurable keyboard shortcut.

#### Scenario: Title-bar icon visibility
- **WHEN** a `.vue` file is the active editor
- **THEN** a Vitrine icon SHALL appear in the editor title bar
- **AND** activating it opens the preview panel

#### Scenario: CodeLens entry
- **WHEN** a `.vue` file is open
- **THEN** a `▶ Preview` CodeLens SHALL render above the component definition
- **AND** clicking it opens the preview panel

### Requirement: Backend-agnostic client
The extension SHALL select the rendering backend (spawned Vite for plain Vue, the
running Nuxt dev server for Nuxt) and SHALL keep the toolbar, `<preview>` handling,
and empty-state behavior identical across backends.

#### Scenario: Nuxt project detected
- **WHEN** the workspace contains a `nuxt.config.*`
- **THEN** the iframe SHALL point at the `@vitrine/nuxt` dev endpoint

#### Scenario: Plain Vue + Vite project detected
- **WHEN** the workspace has a `vite.config.*` and no `nuxt.config.*`
- **THEN** the extension SHALL spawn a Vite dev server and point the iframe at it

### Requirement: Preview toolbar
The panel SHALL provide controls for viewport width (mobile/tablet/full), background
(light/dark), and layout (center/fill), applied to the rendered component without
modifying it.

#### Scenario: Change viewport width
- **WHEN** the user selects a viewport width
- **THEN** the rendered component's container SHALL resize to that width
- **AND** the component source SHALL remain unmodified

### Requirement: Live hot reload
The preview SHALL update on source changes using the backend's own HMR, without a full
remount where the backend supports it.

#### Scenario: Edit the component
- **WHEN** the user edits and the backend pushes an HMR update
- **THEN** the preview SHALL reflect the change without reopening the panel

### Requirement: Friendly missing-props state
WHEN a component fails to mount due to missing required props, the preview SHALL show a
non-error "needs props" state listing the detected prop names, rather than a raw error.

#### Scenario: Required prop absent
- **WHEN** a component with a required prop is previewed with no `<preview>` block
- **THEN** a "needs props" state SHALL list the required prop name(s)
- **AND** no uncaught error overlay SHALL be shown
