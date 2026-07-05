// Server route backing the fixture's useFetch — proves server data resolves
// through the Nuxt runtime during a preview, exactly as in production.
export default defineEventHandler(() => {
  return { name: 'Ada Lovelace', role: 'Founder' }
})
