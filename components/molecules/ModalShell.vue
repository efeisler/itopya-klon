<script setup lang="ts">
// Molecule: modal kabuğu — arka plan, başlık, kapat düğmesi, ESC ile kapanma. İçerik slot ile gelir.
const props = withDefaults(defineProps<{ open: boolean; title: string; width?: string }>(), { width: '480px' })
const emit = defineEmits<{ close: [] }>()

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') emit('close')
}
watch(
  () => props.open,
  (isOpen) => {
    if (!import.meta.client) return
    document.body.style.overflow = isOpen ? 'hidden' : ''
    if (isOpen) window.addEventListener('keydown', onKey)
    else window.removeEventListener('keydown', onKey)
  }
)
onBeforeUnmount(() => {
  if (!import.meta.client) return
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal" @click.self="emit('close')">
        <div class="modal__box" role="dialog" aria-modal="true" :aria-label="title" :style="{ maxWidth: width }">
          <header class="modal__head">
            <h2>{{ title }}</h2>
            <button type="button" class="modal__close" aria-label="Kapat" @click="emit('close')">
              <AtomsIcon name="close" />
            </button>
          </header>
          <div class="modal__body"><slot /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.5);
}
.modal__box {
  width: 100%;
  max-height: calc(100vh - 32px);
  overflow: auto;
  background: #fff;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}
.modal__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--c-border);
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 1;
}
.modal__head h2 { margin: 0; font-size: 17px; }
.modal__close { border: 0; background: none; cursor: pointer; color: var(--c-muted); }
.modal__body { padding: 20px; }
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
