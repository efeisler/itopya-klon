<script setup lang="ts">
// Organism: ekranın sol altında bildirim yığını.
const ui = useUiStore()
</script>

<template>
  <Teleport to="body">
    <TransitionGroup tag="div" name="toast" class="toasts" aria-live="polite">
      <MoleculesToastItem v-for="t in ui.toasts" :key="t.id" :toast="t" @close="ui.removeToast(t.id)" />
    </TransitionGroup>
  </Teleport>
</template>

<style scoped>
/* Sol altta: sağdan açılan mini sepet çekmecesiyle çakışmasın */
.toasts { position: fixed; bottom: 16px; left: 16px; z-index: 300; display: flex; flex-direction: column-reverse; gap: 10px; }
.toast-enter-active, .toast-leave-active { transition: all 0.25s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(-40px); }
@media (max-width: 767px) {
  .toasts { left: 16px; right: 16px; }
}
</style>
