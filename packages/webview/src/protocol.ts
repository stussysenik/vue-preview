/**
 * Messages exchanged between the VS Code webview panel (host) and the rendered
 * preview document running inside the iframe (harness). Both rendering backends
 * speak this identical protocol, so the host stays backend-agnostic.
 */

export type Viewport = 'mobile' | 'tablet' | 'full'
export type Background = 'light' | 'dark'
export type Layout = 'center' | 'fill'

/** Pixel widths applied to the preview container per viewport. `full` = 100%. */
export const VIEWPORT_WIDTHS: Record<Viewport, number | null> = {
  mobile: 390,
  tablet: 768,
  full: null,
}

export interface ToolbarState {
  viewport: Viewport
  background: Background
  layout: Layout
}

export const DEFAULT_TOOLBAR_STATE: ToolbarState = {
  viewport: 'full',
  background: 'light',
  layout: 'center',
}

/** Host → harness: push new toolbar settings into the running preview. */
export interface SetToolbarMessage {
  type: 'vitrine:toolbar'
  state: Partial<ToolbarState>
}

/** Harness → host: the component rendered fine. */
export interface ReadyMessage {
  type: 'vitrine:ready'
  component: string
}

/** Harness → host: the component needs props before it can render. */
export interface NeedsPropsMessage {
  type: 'vitrine:needs-props'
  component: string
  props: string[]
}

/** Harness → host: an unexpected error escaped the component. */
export interface ErrorMessage {
  type: 'vitrine:error'
  component: string
  message: string
}

export type HostMessage = SetToolbarMessage
export type HarnessMessage = ReadyMessage | NeedsPropsMessage | ErrorMessage

export function isHostMessage(value: unknown): value is HostMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { type?: unknown }).type === 'vitrine:toolbar'
  )
}
