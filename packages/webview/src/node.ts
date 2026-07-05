/**
 * Node-safe entry: pure TypeScript only (no `.vue`, no Vue runtime import).
 * Consumed by the VS Code extension, which runs in plain Node and only needs the
 * host/iframe protocol and prop-detection helpers.
 */
export {
  requiredPropNames,
  canRenderBare,
  inferPropsFromError,
} from './props'
export * from './protocol'
