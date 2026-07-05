import type { Component } from 'vue'

/**
 * Extract the names of required props that have no default, given a resolved
 * component's `props` option. Works for both the array form (`['a', 'b']`,
 * never required) and the object form (`{ a: { required: true } }`).
 *
 * This is the basis of the friendly "needs props" empty state: when a bare
 * component declares required props and the user supplied no `<preview>` block,
 * we can name exactly what is missing instead of letting Vue throw.
 */
export function requiredPropNames(component: Component): string[] {
  const props = (component as { props?: unknown }).props
  if (!props) return []

  // Array form: `props: ['label', 'size']` — Vue treats these as optional.
  if (Array.isArray(props)) return []

  if (typeof props !== 'object') return []

  const missing: string[] = []
  for (const [name, def] of Object.entries(props as Record<string, unknown>)) {
    if (!def || typeof def !== 'object') continue
    const spec = def as { required?: boolean; default?: unknown }
    const hasDefault = 'default' in spec && spec.default !== undefined
    if (spec.required === true && !hasDefault) {
      missing.push(name)
    }
  }
  return missing
}

/**
 * Decide whether a bare component can render with no supplied props. A component
 * is renderable when it has no required-without-default props.
 */
export function canRenderBare(component: Component): boolean {
  return requiredPropNames(component).length === 0
}

/**
 * Best-effort parse of prop names out of a Vue render error message, used as a
 * fallback when a component blows up at runtime referencing an undefined prop
 * (e.g. `Cannot read properties of undefined (reading 'foo')`). Returns the
 * declared required prop names so the empty state still has something to show.
 */
export function inferPropsFromError(component: Component, _message: string): string[] {
  return requiredPropNames(component)
}
