<script setup lang="ts">
// Required prop and NO <preview> block → exercises the friendly needs-props
// empty state (it should list `title`), not a red error wall.
defineProps<{ title: string }>()
</script>

<template>
  <h2>{{ title }}</h2>
</template>
