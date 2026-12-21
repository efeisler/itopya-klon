<script setup lang="ts">
// Template: sade kimlik doğrulama iskeleti — yalnızca logo, ortalanmış kart ve kısa alt bilgi.
</script>

<template>
  <div class="auth">
    <header class="auth__head">
      <AtomsLogo :height="38" />
    </header>
    <main class="auth__main">
      <div class="auth__card card">
        <slot />
      </div>
    </main>
    <footer class="auth__foot">
      <NuxtLink to="/gizlilik-politikasi">Gizlilik Politikası</NuxtLink>
      <NuxtLink to="/kullanim-kosullari">Kullanım Koşulları</NuxtLink>
      <NuxtLink to="/sss">Yardım</NuxtLink>
    </footer>
  </div>
</template>

<style scoped>
.auth { min-height: 100vh; display: flex; flex-direction: column; background: var(--c-bg); }
.auth__head { display: flex; justify-content: center; padding: 20px; background: var(--c-dark); }
.auth__main { flex: 1; display: flex; justify-content: center; align-items: flex-start; padding: 40px 16px; }
.auth__card { width: 100%; max-width: 460px; padding: 32px; }
.auth__foot { display: flex; justify-content: center; gap: 20px; padding: 20px; font-size: 12px; color: var(--c-muted); }
@media (max-width: 767px) {
  .auth__main { padding: 16px; }
  .auth__card { padding: 20px; }
}
</style>
