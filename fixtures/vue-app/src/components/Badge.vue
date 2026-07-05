<script setup lang="ts">
// Aliased import — must resolve via the project's own vite.config.
import { accent } from '@/lib/theme'

defineProps<{ label: string; tone?: 'solid' | 'subtle' }>()
</script>

<template>
  <span
    class="badge"
    :style="{
      background: tone === 'subtle' ? 'transparent' : accent,
      color: tone === 'subtle' ? accent : '#fff',
      border: `1px solid ${accent}`,
    }"
  >
    {{ label }}
  </span>
</template>

<preview>
  <Badge label="Shipped" />
</preview>

<style scoped>
.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font: 600 13px/1.6 system-ui, sans-serif;
}
</style>
