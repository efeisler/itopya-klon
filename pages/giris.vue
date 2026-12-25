<script setup lang="ts">
// Sayfa: Giriş (CSR, auth layout, guest middleware). Başarılı girişte ?redirect= adresine döner.
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({
  title: 'Giriş Yap',
  description: 'itopya klon hesabınıza giriş yapın; siparişlerinizi, adreslerinizi ve listelerinizi yönetin.',
  ogTitle: 'Giriş Yap | itopya klon',
  ogDescription: 'itopya klon hesabınıza giriş yapın.',
  robots: 'noindex'
})

const route = useRoute()
function onSuccess(): void {
  const r = route.query.redirect
  void navigateTo(typeof r === 'string' && r.startsWith('/') ? r : '/')
}
</script>

<template>
  <div>
    <h1 class="auth-title">Giriş Yap</h1>
    <p class="auth-sub">Hesabınıza giriş yaparak siparişlerinizi ve listelerinizi yönetin.</p>
    <OrganismsLoginForm @success="onSuccess" />
  </div>
</template>

<style scoped>
.auth-title { margin: 0; font-size: 22px; }
.auth-sub { margin: 6px 0 20px; color: var(--c-muted); font-size: 13px; }
</style>
