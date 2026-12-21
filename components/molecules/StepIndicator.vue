<script setup lang="ts">
// Molecule: ödeme adımları göstergesi (Adres → Kargo → Ödeme).
defineProps<{ steps: string[]; current: number }>()
</script>

<template>
  <ol class="steps">
    <li
      v-for="(s, i) in steps"
      :key="s"
      class="steps__item"
      :class="{ 'steps__item--done': i < current, 'steps__item--active': i === current }"
      :aria-current="i === current ? 'step' : undefined"
    >
      <span class="steps__num">
        <AtomsIcon v-if="i < current" name="check" :size="14" />
        <template v-else>{{ i + 1 }}</template>
      </span>
      <span class="steps__label">{{ s }}</span>
    </li>
  </ol>
</template>

<style scoped>
.steps { display: flex; margin: 0; padding: 0; list-style: none; gap: 8px; }
.steps__item { display: flex; align-items: center; gap: 8px; color: #9ca3af; font-size: 13px; font-weight: 600; }
.steps__item:not(:last-child)::after { content: ''; width: 40px; height: 2px; background: currentColor; opacity: 0.4; }
.steps__num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2px solid currentColor;
  display: grid;
  place-items: center;
  font-size: 12px;
}
.steps__item--active { color: var(--c-primary); }
.steps__item--done { color: var(--c-success); }
@media (max-width: 767px) {
  .steps__label { display: none; }
  .steps__item--active .steps__label { display: inline; }
  .steps__item:not(:last-child)::after { width: 16px; }
}
</style>
