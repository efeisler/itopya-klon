<script setup lang="ts">
// Molecule: yandan açılan çekmece kabuğu (mini sepet, mobil menü, mobil filtre).
const props = withDefaults(defineProps<{ open: boolean; title: string; side?: 'left' | 'right'; width?: string }>(), {
  side: 'right',
  width: '400px'
})
const emit = defineEmits<{ close: [] }>()

watch(
  () => props.open,
  (isOpen) => {
    if (import.meta.client) document.body.style.overflow = isOpen ? 'hidden' : ''
  }
)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="drawer-bg" @click="emit('close')" />
    </Transition>
    <Transition :name="`slide-${side}`">
      <aside
        v-if="open"
        class="drawer"
        :class="`drawer--${side}`"
        :style="{ width: `min(${width}, 90vw)` }"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        @keydown.esc="emit('close')"
      >
        <header class="drawer__head">
          <h2>{{ title }}</h2>
          <button type="button" class="drawer__close" aria-label="Kapat" @click="emit('close')">
            <AtomsIcon name="close" />
          </button>
        </header>
        <div class="drawer__body"><slot /></div>
        <footer v-if="$slots.footer" class="drawer__foot"><slot name="footer" /></footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-bg { position: fixed; inset: 0; z-index: 150; background: rgba(0, 0, 0, 0.45); }
.drawer {
  position: fixed;
  top: 0;
  bottom: 0;
  z-index: 151;
  display: flex;
  flex-direction: column;
  background: #fff;
  box-shadow: var(--shadow-lg);
}
.drawer--right { right: 0; }
.drawer--left { left: 0; }
.drawer__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 18px;
  border-bottom: 1px solid var(--c-border);
}
.drawer__head h2 { margin: 0; font-size: 16px; }
.drawer__close { border: 0; background: none; cursor: pointer; color: var(--c-muted); }
.drawer__body { flex: 1; overflow: auto; padding: 0 18px; }
.drawer__foot { padding: 16px 18px; border-top: 1px solid var(--c-border); }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-right-enter-active, .slide-right-leave-active, .slide-left-enter-active, .slide-left-leave-active { transition: transform 0.25s ease; }
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(100%); }
.slide-left-enter-from, .slide-left-leave-to { transform: translateX(-100%); }
</style>
