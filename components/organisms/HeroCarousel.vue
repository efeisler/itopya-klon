<script setup lang="ts">
// Organism: ana sayfa büyük banner kaydırıcısı. 5 sn'de bir otomatik geçer, üzerine gelince durur.
import type { Banner } from '~/types'

const props = defineProps<{ banners: Banner[] }>()
const index = ref(0)
const paused = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

function go(i: number): void {
  const n = props.banners.length
  if (n) index.value = (i + n) % n
}

onMounted(() => {
  timer = setInterval(() => {
    if (!paused.value) go(index.value + 1)
  }, 5000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section v-if="banners.length" class="hero" aria-roledescription="carousel" @mouseenter="paused = true" @mouseleave="paused = false">
    <div class="hero__track" :style="{ transform: `translateX(-${index * 100}%)` }">
      <NuxtLink
        v-for="(b, i) in banners"
        :key="b.id"
        :to="b.link"
        class="hero__slide"
        :aria-hidden="i !== index"
        :tabindex="i === index ? 0 : -1"
      >
        <img :src="b.image" :alt="b.title" :loading="i === 0 ? 'eager' : 'lazy'" />
      </NuxtLink>
    </div>
    <button type="button" class="hero__nav hero__nav--prev" aria-label="Önceki" @click="go(index - 1)">
      <AtomsIcon name="chevron-left" :size="24" />
    </button>
    <button type="button" class="hero__nav hero__nav--next" aria-label="Sonraki" @click="go(index + 1)">
      <AtomsIcon name="chevron-right" :size="24" />
    </button>
    <div class="hero__dots">
      <button
        v-for="(b, i) in banners"
        :key="b.id"
        type="button"
        class="hero__dot"
        :class="{ 'hero__dot--active': i === index }"
        :aria-label="`${i + 1}. banner: ${b.title}`"
        @click="go(i)"
      />
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; overflow: hidden; border-radius: var(--radius); background: var(--c-dark); }
.hero__track { display: flex; height: 100%; transition: transform 0.5s ease; }
.hero__slide { flex: 0 0 100%; height: 100%; }
/* Yan kart daha uzunsa banner yüksekliği doldurur; tek başınayken 3:1 oranını korur */
.hero__slide img { width: 100%; height: 100%; min-height: 100%; aspect-ratio: 3 / 1; object-fit: cover; }
.hero__nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  display: grid;
  place-items: center;
  opacity: 0;
  transition: opacity 0.2s;
}
.hero:hover .hero__nav, .hero__nav:focus-visible { opacity: 1; }
.hero__nav--prev { left: 16px; }
.hero__nav--next { right: 16px; }
.hero__dots { position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; }
.hero__dot { width: 10px; height: 10px; border-radius: 5px; border: 0; background: rgba(255, 255, 255, 0.55); cursor: pointer; transition: width 0.2s; }
.hero__dot--active { width: 28px; background: var(--c-primary); }
@media (max-width: 767px) {
  .hero__slide img { aspect-ratio: 3 / 1; }
  .hero__nav { display: none; }
}
</style>
