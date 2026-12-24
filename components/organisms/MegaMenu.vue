<script setup lang="ts">
// Organism: masaüstü kategori menüsü. itopya'daki gibi grup başlığına tıklayınca alt kategoriler açılır;
// aynı başlığa / dışarıya tıklayınca, ESC'ye basınca veya sayfa değişince kapanır.
// Veriyi catalog store'dan alır; store SSR'da bir kez doldurulur.
const catalog = useCatalogStore()
await useAsyncData('catalog-menu', async () => {
  await catalog.load()
  return true
})

const active = ref<string | null>(null)
const root = ref<HTMLElement | null>(null)
const route = useRoute()
watch(() => route.fullPath, () => (active.value = null))

function toggle(slug: string): void {
  active.value = active.value === slug ? null : slug
}

function onDocumentClick(e: MouseEvent): void {
  if (active.value && root.value && !root.value.contains(e.target as Node)) active.value = null
}
function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') active.value = null
}
onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <nav ref="root" class="mm" aria-label="Kategoriler">
    <div class="container mm__bar">
      <div v-for="g in catalog.groups" :key="g.slug" class="mm__group">
        <button
          type="button"
          class="mm__link"
          :class="{ 'mm__link--active': active === g.slug }"
          :aria-expanded="active === g.slug"
          @click="toggle(g.slug)"
        >
          {{ g.name }}
          <AtomsIcon name="chevron-down" :size="14" class="mm__chevron" />
        </button>
        <div v-show="active === g.slug" class="mm__panel">
          <div class="container mm__panel-inner">
            <NuxtLink v-for="c in g.categories" :key="c.slug" :to="`/kategori/${c.slug}`" class="mm__cat">
              <img :src="c.image" :alt="c.name" loading="lazy" />
              <span>{{ c.name }}</span>
            </NuxtLink>
          </div>
        </div>
      </div>
      <NuxtLink to="/oem-paketler" class="mm__link">OEM Paketler</NuxtLink>
      <NuxtLink to="/kampanyalar" class="mm__link">Kampanyalar</NuxtLink>
      <NuxtLink to="/kendin-topla" class="mm__link mm__link--highlight">
        <AtomsIcon name="cpu" :size="16" /> Kendin Topla
      </NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.mm { background: var(--c-dark-2); color: #fff; position: relative; }
.mm__bar { display: flex; align-items: stretch; height: 46px; }
.mm__group { display: flex; }
.mm__link {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.2px;
  white-space: nowrap;
  background: none;
  border: 0;
  color: inherit;
  font-family: inherit;
  cursor: pointer;
}
.mm__chevron { transition: transform 0.15s; }
.mm__link--active .mm__chevron { transform: rotate(180deg); }
.mm__link:hover, .mm__link--active { background: rgba(255, 255, 255, 0.08); color: var(--c-primary); }
.mm__link--highlight { margin-left: auto; background: var(--c-primary); color: #fff; }
.mm__link--highlight:hover { background: var(--c-primary-dark); color: #fff; }
.mm__panel {
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  background: #fff;
  color: var(--c-text);
  box-shadow: var(--shadow-lg);
  border-top: 3px solid var(--c-primary);
}
.mm__panel-inner { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; padding-top: 20px; padding-bottom: 20px; }
.mm__cat { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 10px; border-radius: var(--radius); font-weight: 600; font-size: 13px; text-align: center; }
.mm__cat img { width: 100%; max-width: 120px; border-radius: var(--radius-sm); }
.mm__cat:hover { background: var(--c-bg); color: var(--c-primary); }
@media (max-width: 1023px) {
  .mm { display: none; }
}
</style>
