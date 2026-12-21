<script setup lang="ts">
// Atom: tembel yüklenen görsel; yüklenemezse yer tutucuya düşer.
const props = withDefaults(defineProps<{ src: string; alt: string; ratio?: string; fit?: 'contain' | 'cover' }>(), {
  ratio: '1 / 1',
  fit: 'contain'
})
const failed = ref(false)
const shown = computed(() => (failed.value || !props.src ? '/images/products/islemci-1.svg' : props.src))
</script>

<template>
  <span class="img" :style="{ aspectRatio: ratio }">
    <img :src="shown" :alt="alt" loading="lazy" decoding="async" :style="{ objectFit: fit }" @error="failed = true" />
  </span>
</template>

<style scoped>
.img {
  display: block;
  width: 100%;
  overflow: hidden;
  background: #fff;
}
.img img {
  width: 100%;
  height: 100%;
}
</style>
