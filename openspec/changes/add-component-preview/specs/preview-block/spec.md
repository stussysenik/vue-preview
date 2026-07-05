# Spec delta: preview-block

> The SwiftUI `#Preview` analog — the opt-in escape hatch for supplying props/usage.

## ADDED Requirements

### Requirement: Optional `<preview>` SFC block
An SFC MAY contain a `<preview>` block describing example usage of the component. When
present, the preview SHALL mount the block's content instead of the bare component.

#### Scenario: Block present
- **WHEN** an SFC contains `<preview><Button label="Hi"/></preview>`
- **THEN** the preview SHALL render `<Button label="Hi"/>` instead of a propless `Button`

#### Scenario: Block absent
- **WHEN** an SFC has no `<preview>` block
- **THEN** the preview SHALL render the bare component (zero-config default)

### Requirement: Block does not affect the build
The `<preview>` block SHALL be ignored by the production build and SHALL NOT appear in
shipped output.

#### Scenario: Production build
- **WHEN** the project is built for production
- **THEN** the `<preview>` block SHALL be stripped and SHALL NOT ship

### Requirement: Editor tooling recognizes the block
The `<preview>` block SHALL be recognized by Vue editor tooling (Volar/TS) so it is not
reported as a syntax error.

#### Scenario: Open an SFC with a preview block
- **WHEN** an SFC containing a `<preview>` block is opened in the editor
- **THEN** no spurious syntax/type error SHALL be reported for the block
