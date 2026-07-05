<script setup lang="ts">
import { computed, onErrorCaptured, ref, shallowRef, watch } from 'vue'
import type { Component } from 'vue'
import {
  DEFAULT_TOOLBAR_STATE,
  VIEWPORT_WIDTHS,
  isHostMessage,
  type Background,
  type HarnessMessage,
  type Layout,
  type ToolbarState,
  type Viewport,
} from './protocol'
import { requiredPropNames } from './props'

/**
 * The chrome shared by every backend. It owns centering, viewport width,
 * background, and the friendly "needs props" empty state — so the previewed
 * component itself stays completely untouched (design D7).
 *
 * `target` is the bare component. `previewRender`, when provided by a
 * `<preview>` block, takes precedence and is mounted instead (preview-block spec).
 */
const props = defineProps<{
  target: Component
  componentName: string
  previewRender?: () => unknown
}>()

const state = ref<ToolbarState>({ ...DEFAULT_TOOLBAR_STATE })

const failedProps = shallowRef<string[] | null>(null)
const renderKey = ref(0)

const hasPreviewBlock = computed(() => typeof props.previewRender === 'function')

// A <preview> block compiles to a render function; wrap it as a tiny component
// so the harness can mount it through the same <component :is> path. The host
// component is registered locally under its own name so `<Button .../>` inside
// the block resolves to the real target — never back into this wrapper.
const previewComponent = computed<Component | null>(() =>
  props.previewRender
    ? {
        name: 'VitrinePreview',
        components: { [props.componentName]: props.target },
        render: props.previewRender,
      }
    : null,
)

// A bare component with required props (and no <preview> block) is shown as the
// needs-props empty state *proactively* — we never let it crash first.
const missingRequired = computed(() =>
  hasPreviewBlock.value ? [] : requiredPropNames(props.target),
)

const needsProps = computed(() => failedProps.value ?? (missingRequired.value.length ? missingRequired.value : null))

const containerWidth = computed(() => {
  const w = VIEWPORT_WIDTHS[state.value.viewport]
  return w === null ? '100%' : `${w}px`
})

function post(message: HarnessMessage) {
  // The harness lives in an iframe; report status up to the VS Code panel host.
  if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
    window.parent.postMessage(message, '*')
  }
}

onErrorCaptured((err) => {
  // Last-resort net: if a render still throws, fall back to needs-props using
  // the declared required props rather than showing a red error wall.
  const required = requiredPropNames(props.target)
  if (required.length) {
    failedProps.value = required
    post({ type: 'vitrine:needs-props', component: props.componentName, props: required })
  } else {
    post({
      type: 'vitrine:error',
      component: props.componentName,
      message: err instanceof Error ? err.message : String(err),
    })
  }
  return false // stop propagation; keep the harness alive
})

watch(
  needsProps,
  (missing) => {
    if (missing) {
      post({ type: 'vitrine:needs-props', component: props.componentName, props: missing })
    } else {
      post({ type: 'vitrine:ready', component: props.componentName })
    }
  },
  { immediate: true },
)

// Host (VS Code panel) drives the toolbar via postMessage so the same controls
// work identically across the Vite and Nuxt backends.
if (typeof window !== 'undefined') {
  window.addEventListener('message', (event) => {
    if (!isHostMessage(event.data)) return
    state.value = { ...state.value, ...event.data.state }
  })
}

defineExpose({
  setViewport: (v: Viewport) => (state.value.viewport = v),
  setBackground: (b: Background) => (state.value.background = b),
  setLayout: (l: Layout) => (state.value.layout = l),
})
</script>

<template>
  <div class="vitrine-harness" :data-bg="state.background" :data-layout="state.layout">
    <div class="vitrine-stage" :style="{ width: containerWidth }">
      <div v-if="needsProps" class="vitrine-needs-props" role="status">
        <div class="vitrine-needs-props__title">Needs props</div>
        <p class="vitrine-needs-props__hint">
          <strong>{{ componentName }}</strong> declares required props. Add a
          <code>&lt;preview&gt;</code> block to supply them.
        </p>
        <ul class="vitrine-needs-props__list">
          <li v-for="name in needsProps" :key="name"><code>{{ name }}</code></li>
        </ul>
      </div>
      <template v-else>
        <component :is="previewComponent" v-if="hasPreviewBlock" :key="renderKey" />
        <component :is="target" v-else :key="renderKey" />
      </template>
    </div>
  </div>
</template>
