<script setup lang="ts">
defineProps<{
  id: string
  available: string[]
}>()
</script>

<template>
  <div class="vitrine-not-found" role="status">
    <div class="vitrine-not-found__title">Component not found</div>
    <p v-if="id" class="vitrine-not-found__hint">
      Nuxt could not resolve a component named <code>{{ id }}</code>.
    </p>
    <p v-else class="vitrine-not-found__hint">
      No <code>?component=&lt;Name&gt;</code> was provided.
    </p>
    <details v-if="available.length" class="vitrine-not-found__list">
      <summary>{{ available.length }} resolvable components</summary>
      <ul>
        <li v-for="name in available" :key="name"><code>{{ name }}</code></li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
.vitrine-not-found {
  font-family: ui-sans-serif, system-ui, sans-serif;
  max-width: 420px;
  margin: 48px auto;
  padding: 24px;
  border: 1px dashed #c0392b;
  border-radius: 10px;
  color: #c0392b;
}
.vitrine-not-found__title {
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-size: 13px;
  margin-bottom: 8px;
}
.vitrine-not-found__hint {
  margin: 0 0 12px;
  color: #555;
  font-size: 14px;
}
.vitrine-not-found code {
  font-family: ui-monospace, Menlo, monospace;
}
.vitrine-not-found__list summary {
  cursor: pointer;
  color: #555;
}
</style>
