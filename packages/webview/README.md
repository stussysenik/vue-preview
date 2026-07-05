# @vitrine/webview

Shared chrome consumed by **both** rendering backends, so behavior is identical
across Vue and Nuxt.

## Exports

| Subpath | Purpose |
| --- | --- |
| `.` | `mountPreview`, `PreviewHarness`, prop helpers, protocol (source, for Vite/Nuxt) |
| `./PreviewHarness.vue` | The chrome component (centering, viewport, bg, needs-props) |
| `./style.css` | Harness styles |
| `./node` | Node-safe protocol + prop helpers (for the VS Code extension) |
| `./preview-block` | Pure `<preview>` block parse/compile (`@vue/compiler-sfc`) |
| `./vite-preview-block` | Vite plugin wiring the `<preview>` block transform |
| `./volar` | Volar language plugin so `<preview>` isn't flagged in the editor |

`PreviewHarness` owns all the preview chrome so the previewed component stays
untouched (design D7). When a component declares required props and no `<preview>`
block is present, the harness shows a friendly "needs props" state listing the
missing names instead of letting Vue throw.
