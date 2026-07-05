// De-risk spike + E2E fixture: a real Nuxt app with the Vitrine module enabled.
// One line in `modules` — the accepted Nuxt install cost (design D2).
export default defineNuxtConfig({
  modules: ['@vitrine/nuxt'],
  devtools: { enabled: false },
})
