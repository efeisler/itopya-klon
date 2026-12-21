<script setup lang="ts">
// Organism: mobil menü çekmecesi — akordeon kategori listesi + hesap bağlantıları.
const ui = useUiStore()
const catalog = useCatalogStore()
const { isLoggedIn, displayName, logoutAndRedirect } = useAuth()
const open = computed(() => ui.drawer === 'mobile-menu')
const expanded = ref<string | null>(null)

const route = useRoute()
watch(() => route.fullPath, () => ui.drawer === 'mobile-menu' && ui.closeDrawer())
</script>

<template>
  <MoleculesDrawerShell :open="open" title="Menü" side="left" width="340px" @close="ui.closeDrawer()">
    <div class="mm-user">
      <template v-if="isLoggedIn">
        <AtomsIcon name="user" />
        <span>Merhaba, <strong>{{ displayName }}</strong></span>
      </template>
      <template v-else>
        <AtomsButton to="/giris" size="sm">Giriş Yap</AtomsButton>
        <AtomsButton to="/kayit" size="sm" variant="outline">Üye Ol</AtomsButton>
      </template>
    </div>
    <nav aria-label="Mobil kategori menüsü">
      <div v-for="g in catalog.groups" :key="g.slug" class="mm-group">
        <button type="button" class="mm-row" :aria-expanded="expanded === g.slug" @click="expanded = expanded === g.slug ? null : g.slug">
          {{ g.name }}
          <AtomsIcon :name="expanded === g.slug ? 'minus' : 'plus'" :size="16" />
        </button>
        <div v-show="expanded === g.slug" class="mm-sub">
          <NuxtLink v-for="c in g.categories" :key="c.slug" :to="`/kategori/${c.slug}`">{{ c.name }}</NuxtLink>
        </div>
      </div>
      <NuxtLink to="/oem-paketler" class="mm-row">OEM Paketler</NuxtLink>
      <NuxtLink to="/kendin-topla" class="mm-row mm-row--hl">Kendin Topla</NuxtLink>
      <NuxtLink to="/kampanyalar" class="mm-row">Kampanyalar</NuxtLink>
    </nav>
    <div v-if="isLoggedIn" class="mm-account">
      <NuxtLink to="/hesabim">Hesabım</NuxtLink>
      <NuxtLink to="/hesabim/siparisler">Siparişlerim</NuxtLink>
      <NuxtLink to="/hesabim/listelerim">Listelerim</NuxtLink>
      <button type="button" @click="logoutAndRedirect">Çıkış Yap</button>
    </div>
    <div class="mm-account">
      <NuxtLink to="/magazalarimiz">Mağazalarımız</NuxtLink>
      <NuxtLink to="/sss">Yardım</NuxtLink>
      <NuxtLink to="/iletisim">İletişim</NuxtLink>
    </div>
  </MoleculesDrawerShell>
</template>

<style scoped>
.mm-user { display: flex; gap: 8px; align-items: center; padding: 16px 0; border-bottom: 1px solid var(--c-border); }
.mm-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 14px 0;
  border: 0;
  border-bottom: 1px solid var(--c-border);
  background: none;
  font-weight: 700;
  font-size: 14px;
  text-transform: uppercase;
  cursor: pointer;
  text-align: left;
}
.mm-row--hl { color: var(--c-primary); }
.mm-sub { display: flex; flex-direction: column; padding: 4px 0 8px 12px; }
.mm-sub a { padding: 8px 0; font-size: 14px; }
.mm-account { display: flex; flex-direction: column; padding: 12px 0; border-bottom: 1px solid var(--c-border); }
.mm-account a, .mm-account button { padding: 8px 0; border: 0; background: none; text-align: left; font-size: 14px; cursor: pointer; }
</style>
