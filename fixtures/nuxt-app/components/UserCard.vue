<script setup lang="ts">
// Exercises the moat: an auto-imported composable (useState) AND server data
// (useFetch) — both only resolvable inside a running Nuxt runtime. No manual
// imports; these are Nuxt auto-imports.
const visits = useState('vitrine-visits', () => 0)
visits.value++

const { data: user } = await useFetch('/api/whoami')
</script>

<template>
  <div class="user-card">
    <div class="user-card__name">{{ user?.name ?? 'Loading…' }}</div>
    <div class="user-card__role">{{ user?.role }}</div>
    <div class="user-card__visits">Render #{{ visits }}</div>
  </div>
</template>

<preview>
  <UserCard />
</preview>

<style scoped>
.user-card {
  display: inline-block;
  padding: 16px 20px;
  border: 1px solid #ddd;
  border-radius: 12px;
  font-family: system-ui, sans-serif;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
.user-card__name {
  font-weight: 600;
  font-size: 16px;
}
.user-card__role {
  color: #666;
  font-size: 13px;
}
.user-card__visits {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
}
</style>
