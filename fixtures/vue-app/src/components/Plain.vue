<script setup lang="ts">
// No required props, no <preview> block → renders bare (zero-config default).
const now = new Date().getFullYear()
</script>

<template>
  <div style="font: 14px system-ui; padding: 12px">Hello from Vitrine · {{ now }}</div>
</template>
