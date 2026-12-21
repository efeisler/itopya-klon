<script setup lang="ts">
// Molecule: boş durum / hata ekranı (boş sepet, sonuç yok, sipariş yok...).
import type { IconName } from '~/components/atoms/Icon.vue'

withDefaults(
  defineProps<{ icon?: IconName; title: string; text?: string; actionLabel?: string; actionTo?: string; tone?: 'muted' | 'error' }>(),
  { icon: 'info', text: undefined, actionLabel: undefined, actionTo: undefined, tone: 'muted' }
)
const emit = defineEmits<{ action: [] }>()
</script>

<template>
  <div class="empty" :class="`empty--${tone}`">
    <span class="empty__icon"><AtomsIcon :name="icon" :size="40" /></span>
    <h3 class="empty__title">{{ title }}</h3>
    <p v-if="text" class="empty__text">{{ text }}</p>
    <AtomsButton v-if="actionLabel && actionTo" :to="actionTo">{{ actionLabel }}</AtomsButton>
    <AtomsButton v-else-if="actionLabel" @click="emit('action')">{{ actionLabel }}</AtomsButton>
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  padding: 48px 16px;
  background: #fff;
  border-radius: var(--radius);
}
.empty__icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--c-bg);
  color: var(--c-muted);
}
.empty--error .empty__icon { background: #fee2e2; color: var(--c-danger); }
.empty__title { margin: 6px 0 0; font-size: 18px; }
.empty__text { margin: 0 0 8px; color: var(--c-muted); max-width: 420px; }
</style>
