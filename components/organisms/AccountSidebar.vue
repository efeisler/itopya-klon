<script setup lang="ts">
// Organism: "Hesabım" yan menüsü — account layout'unda kullanılır.
import type { IconName } from '~/components/atoms/Icon.vue'

const { displayName, user, logoutAndRedirect } = useAuth()
const links: { label: string; to: string; icon: IconName }[] = [
  { label: 'Üyelik Bilgilerim', to: '/hesabim', icon: 'user' },
  { label: 'Siparişlerim', to: '/hesabim/siparisler', icon: 'package' },
  { label: 'Adres Bilgilerim', to: '/hesabim/adresler', icon: 'map-pin' },
  { label: 'Listelerim', to: '/hesabim/listelerim', icon: 'heart' },
  { label: 'Yorumlarım', to: '/hesabim/yorumlarim', icon: 'star' }
]
</script>

<template>
  <aside class="as card">
    <div class="as__user">
      <span class="as__avatar">{{ displayName.charAt(0) || '?' }}</span>
      <div>
        <strong>{{ displayName }}</strong>
        <small>{{ user?.email }}</small>
      </div>
    </div>
    <nav class="as__nav" aria-label="Hesap menüsü">
      <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="as__link" :exact-active-class="l.to === '/hesabim' ? 'as__link--active' : ''" :active-class="l.to === '/hesabim' ? '' : 'as__link--active'">
        <AtomsIcon :name="l.icon" :size="18" /> {{ l.label }}
      </NuxtLink>
      <button type="button" class="as__link" @click="logoutAndRedirect"><AtomsIcon name="logout" :size="18" /> Çıkış Yap</button>
    </nav>
  </aside>
</template>

<style scoped>
.as { padding: 8px 0; }
.as__user { display: flex; align-items: center; gap: 12px; padding: 12px 16px 16px; border-bottom: 1px solid var(--c-border); }
.as__user div { display: flex; flex-direction: column; min-width: 0; }
.as__user small { color: var(--c-muted); overflow: hidden; text-overflow: ellipsis; }
.as__avatar { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--c-primary); color: #fff; font-weight: 700; font-size: 18px; text-transform: uppercase; flex-shrink: 0; }
.as__nav { display: flex; flex-direction: column; padding-top: 6px; }
.as__link { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border: 0; border-left: 3px solid transparent; background: none; font-size: 14px; cursor: pointer; text-align: left; }
.as__link:hover { background: var(--c-bg); }
.as__link--active { border-left-color: var(--c-primary); color: var(--c-primary); font-weight: 600; background: #fff7ed; }
@media (max-width: 1023px) {
  .as__user { display: none; }
  .as__nav { flex-direction: row; overflow-x: auto; padding: 0; }
  .as__link { white-space: nowrap; border-left: 0; border-bottom: 3px solid transparent; }
  .as__link--active { border-bottom-color: var(--c-primary); }
}
</style>
