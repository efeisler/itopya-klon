<script setup lang="ts">
// Organism: üst bilgi — üst bağlantı çubuğu, logo, arama (öneri API'si), hesap menüsü, sepet; altında mega menü.
import type { SearchSuggestion } from '~/types'

const ui = useUiStore()
const cart = useCartStore()
const favorites = useFavoritesStore()
const { isLoggedIn, displayName, logoutAndRedirect } = useAuth()

const query = ref('')
const { suggestions, loading } = useSearchSuggestions(query)

const route = useRoute()
watch(
  () => route.query.q,
  (q) => (query.value = typeof q === 'string' ? q : ''),
  { immediate: true }
)

function onSearch(q: string): void {
  void navigateTo({ path: '/arama', query: { q } })
}
function onSelect(s: SearchSuggestion): void {
  query.value = ''
  void navigateTo(s.link)
}

// Hesap menüsü mega menü gibi tıklayınca açılır; dışarıya tıklayınca, ESC'ye basınca veya sayfa değişince kapanır.
const accountOpen = ref(false)
const accountRoot = ref<HTMLElement | null>(null)
watch(() => route.fullPath, () => (accountOpen.value = false))

function onDocumentClick(e: MouseEvent): void {
  if (accountOpen.value && accountRoot.value && !accountRoot.value.contains(e.target as Node)) accountOpen.value = false
}
function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') accountOpen.value = false
}
onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})

const topLinks = [
  { label: 'OEM Paketler', to: '/oem-paketler' },
  { label: 'Kendin Topla', to: '/kendin-topla' },
  { label: 'Kampanyalar', to: '/kampanyalar' },
  { label: 'Mağazalarımız', to: '/magazalarimiz' },
  { label: 'Hakkımızda', to: '/hakkimizda' },
  { label: 'Yardım', to: '/sss' }
]
const accountLinks = [
  { label: 'Hesabım', to: '/hesabim' },
  { label: 'Siparişlerim', to: '/hesabim/siparisler' },
  { label: 'Listelerim', to: '/hesabim/listelerim' },
  { label: 'Adres Bilgilerim', to: '/hesabim/adresler' },
  { label: 'Yorumlarım', to: '/hesabim/yorumlarim' }
]
</script>

<template>
  <header class="hdr">
    <div class="hdr__top">
      <div class="container hdr__top-inner">
        <span class="hdr__promo"><AtomsIcon name="truck" :size="14" /> {{ formatPrice(2000) }} üzeri kargo bedava</span>
        <nav class="hdr__top-links" aria-label="Üst bağlantılar">
          <NuxtLink v-for="l in topLinks" :key="l.to" :to="l.to">{{ l.label }}</NuxtLink>
        </nav>
      </div>
    </div>

    <div class="hdr__main">
      <div class="container hdr__main-inner">
        <button type="button" class="hdr__burger" aria-label="Menüyü aç" @click="ui.openDrawer('mobile-menu')">
          <AtomsIcon name="menu" :size="24" />
        </button>
        <AtomsLogo />
        <div class="hdr__search">
          <MoleculesSearchBar v-model="query" :suggestions="suggestions" :loading="loading" @submit="onSearch" @select="onSelect" />
        </div>
        <div class="hdr__actions">
          <div ref="accountRoot" class="hdr__account">
            <ClientOnly>
              <NuxtLink v-if="!isLoggedIn" to="/giris" class="hdr__action">
                <AtomsIcon name="user" :size="22" />
                <span class="hdr__action-text"><small>Merhaba,</small>Giriş Yapın</span>
              </NuxtLink>
              <button v-else type="button" class="hdr__action" :aria-expanded="accountOpen" @click="accountOpen = !accountOpen">
                <AtomsIcon name="user" :size="22" />
                <span class="hdr__action-text"><small>Merhaba,</small>{{ displayName }}</span>
              </button>
              <template #fallback>
                <span class="hdr__action">
                  <AtomsIcon name="user" :size="22" />
                  <span class="hdr__action-text"><small>Merhaba,</small>Giriş Yapın</span>
                </span>
              </template>
            </ClientOnly>
            <div v-if="isLoggedIn && accountOpen" class="hdr__dropdown">
              <NuxtLink v-for="l in accountLinks" :key="l.to" :to="l.to" @click="accountOpen = false">{{ l.label }}</NuxtLink>
              <button type="button" @click="logoutAndRedirect">Çıkış Yap</button>
            </div>
          </div>
          <NuxtLink to="/hesabim/listelerim" class="hdr__action hdr__icon-only" aria-label="Listelerim">
            <span class="hdr__icon-wrap">
              <AtomsIcon name="heart" :size="22" />
              <ClientOnly><AtomsCountBubble :count="favorites.count" /></ClientOnly>
            </span>
          </NuxtLink>
          <button type="button" class="hdr__action hdr__cart" @click="ui.openDrawer('mini-cart')">
            <span class="hdr__icon-wrap">
              <AtomsIcon name="cart" :size="22" />
              <ClientOnly><AtomsCountBubble :count="cart.count" /></ClientOnly>
            </span>
            <span class="hdr__action-text"><small>Alışveriş</small>Sepetim</span>
          </button>
        </div>
      </div>
    </div>

    <OrganismsMegaMenu />
  </header>
</template>

<style scoped>
.hdr { position: relative; z-index: 50; }
.hdr__top { background: #fff; border-bottom: 1px solid var(--c-border); font-size: 12px; }
.hdr__top-inner { display: flex; justify-content: space-between; align-items: center; height: 34px; }
.hdr__promo { display: flex; gap: 6px; align-items: center; color: var(--c-success); font-weight: 600; }
.hdr__top-links { display: flex; gap: 18px; color: var(--c-muted); }
.hdr__top-links a:hover { color: var(--c-primary); }

.hdr__main { background: var(--c-dark); color: #fff; }
.hdr__main-inner { display: flex; align-items: center; gap: 24px; height: 76px; }
.hdr__burger { display: none; border: 0; background: none; color: #fff; cursor: pointer; padding: 4px; }
.hdr__search { flex: 1; max-width: 640px; }
.hdr__search :deep(.input) { height: 44px; border: 0; }
.hdr__actions { display: flex; align-items: center; gap: 18px; margin-left: auto; }
.hdr__action {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  background: none;
  color: #fff;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  text-align: left;
  padding: 0;
}
.hdr__action:hover { color: var(--c-primary); }
.hdr__action-text { display: flex; flex-direction: column; line-height: 1.2; max-width: 130px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.hdr__action-text small { font-weight: 400; font-size: 11px; opacity: 0.75; }
.hdr__icon-wrap { position: relative; display: inline-flex; }
.hdr__account { position: relative; }
.hdr__dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 60; /* altındaki mega menü çubuğunun üstünde kalsın */
  min-width: 210px;
  padding: 8px 0;
  background: #fff;
  color: var(--c-text);
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
}
.hdr__dropdown a, .hdr__dropdown button {
  padding: 9px 16px;
  border: 0;
  background: none;
  text-align: left;
  font-size: 13px;
  cursor: pointer;
}
.hdr__dropdown a:hover, .hdr__dropdown button:hover { background: var(--c-bg); color: var(--c-primary); }

/* Tablet */
@media (max-width: 1023px) {
  .hdr__top-links { display: none; }
  .hdr__action-text { display: none; }
  .hdr__main-inner { gap: 16px; }
}
/* Mobil: arama ikinci satıra iner */
@media (max-width: 767px) {
  .hdr__top { display: none; }
  .hdr__burger { display: block; }
  .hdr__main-inner { flex-wrap: wrap; height: auto; padding-top: 10px; padding-bottom: 10px; row-gap: 10px; }
  .hdr__search { order: 5; flex-basis: 100%; max-width: none; }
  .hdr__icon-only { display: none; }
}
</style>
