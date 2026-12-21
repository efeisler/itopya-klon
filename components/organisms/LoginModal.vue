<script setup lang="ts">
// Organism: giriş modalı — giriş gerektiren işlemde (Listeye Ekle, yorum yaz) açılır.
const ui = useUiStore()
const open = computed(() => ui.modal === 'login')

function onSuccess(): void {
  ui.closeModal()
  if (ui.afterLoginRedirect) {
    void navigateTo(ui.afterLoginRedirect)
    ui.afterLoginRedirect = null
  }
}
</script>

<template>
  <MoleculesModalShell :open="open" title="Giriş Yap" width="420px" @close="ui.closeModal()">
    <OrganismsLoginForm @success="onSuccess" />
  </MoleculesModalShell>
</template>
