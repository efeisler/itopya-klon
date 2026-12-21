<script setup lang="ts">
// Atom: 5 yıldızlı puan. interactive=true ise tıklanarak puan seçilir (yorum formu).
const props = withDefaults(defineProps<{ value: number; size?: number; interactive?: boolean }>(), {
  size: 14,
  interactive: false
})
const emit = defineEmits<{ select: [value: number] }>()

const hover = ref(0)
const shown = computed(() => (hover.value || props.value))
</script>

<template>
  <span
    class="rating"
    :class="{ 'rating--interactive': interactive }"
    role="img"
    :aria-label="`5 üzerinden ${value} puan`"
    @mouseleave="hover = 0"
  >
    <svg
      v-for="i in 5"
      :key="i"
      :width="size"
      :height="size"
      viewBox="0 0 24 24"
      class="rating__star"
      :class="{ 'rating__star--on': i <= Math.round(shown) }"
      @mouseenter="interactive && (hover = i)"
      @click="interactive && emit('select', i)"
    >
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />
    </svg>
  </span>
</template>

<style scoped>
.rating { display: inline-flex; gap: 1px; }
.rating__star { fill: #d1d5db; }
.rating__star--on { fill: #fbbf24; }
.rating--interactive .rating__star { cursor: pointer; }
</style>
