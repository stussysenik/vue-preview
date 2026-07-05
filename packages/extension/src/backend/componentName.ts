/** Derive the PascalCase component name from a `.vue` file path. */
export function componentNameFromPath(id: string): string {
  const base = id.replace(/\\/g, '/').split('/').pop() ?? 'Component'
  const stem = base.replace(/\.vue(\?.*)?$/, '')
  return stem
    .split(/[-_\s]+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('')
}
