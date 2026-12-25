<script setup lang="ts">
// Sayfa: Kendin Topla (CSR). Adım adım parça seçimi; uyumlu parçalar API'den soket/bellek tipine göre süzülür.
// Seçimler builder store'da tutulur (localStorage), toplam ve uyarılar store getter'larından gelir.
import type { Product } from '~/types'
import { BUILDER_STEPS, type BuilderStep } from '~/stores/builder'

const builder = useBuilderStore()
const catalog = useCatalogStore()
const cart = useCartStore()
const ui = useUiStore()
const toast = useToast()
const api = useApi()

await catalog.load()
const stepName = (s: BuilderStep): string => catalog.categoryBySlug(s)?.name ?? s

const filters = computed(() => builder.filtersFor(builder.activeStep))
const { data: options, status, error, refresh } = await useAsyncData(
  'builder-options',
  () => api.get<Product[]>(`/builder/${builder.activeStep}`, filters.value),
  { watch: [() => builder.activeStep, filters], server: false, default: () => [] as Product[] }
)

const search = ref('')
const visible = computed(() => {
  const q = search.value.toLocaleLowerCase('tr')
  return (options.value ?? []).filter((p) => !q || p.name.toLocaleLowerCase('tr').includes(q))
})
watch(() => builder.activeStep, () => (search.value = ''))

function addAllToCart(): void {
  if (!builder.selectedList.length) return
  builder.selectedList.forEach((p) => cart.add(p))
  toast.success(`${builder.selectedList.length} parça sepete eklendi.`)
  ui.openDrawer('mini-cart')
}

useSeoMeta({
  title: 'Kendin Topla — PC Toplama Sihirbazı',
  description: 'Parçaları uyumluluk kontrolüyle seçerek kendi bilgisayarını topla.',
  ogTitle: 'Kendin Topla — PC Toplama Sihirbazı | itopya klon',
  ogDescription: 'İşlemci, anakart, RAM ve diğer parçaları uyumluluk kontrolüyle seçerek kendi bilgisayarını topla.'
})
</script>

<template>
  <div class="container kt">
    <MoleculesBreadcrumb :items="[{ label: 'Kendin Topla' }]" />
    <header class="kt__head">
      <div>
        <h1><AtomsIcon name="cpu" :size="28" /> Kendin Topla</h1>
        <p>Parçaları sırayla seç; uyumsuz parçalar otomatik olarak elenir.</p>
      </div>
      <AtomsButton v-if="builder.completedCount" variant="outline" size="sm" @click="builder.clear()"><AtomsIcon name="trash" :size="14" /> Sıfırla</AtomsButton>
    </header>

    <div class="kt__grid">
      <!-- Adımlar -->
      <ol class="kt__steps card">
        <li v-for="(s, i) in BUILDER_STEPS" :key="s">
          <button type="button" class="kt__step" :class="{ 'kt__step--active': builder.activeStep === s, 'kt__step--done': builder.selections[s] }" @click="builder.activeStep = s">
            <span class="kt__num">
              <AtomsIcon v-if="builder.selections[s]" name="check" :size="14" />
              <template v-else>{{ i + 1 }}</template>
            </span>
            <span class="kt__step-text">
              <strong>{{ stepName(s) }}</strong>
              <small v-if="builder.selections[s]">{{ builder.selections[s]?.name }}</small>
              <small v-else>Seçilmedi</small>
            </span>
            <span v-if="builder.selections[s]" class="kt__step-price">{{ formatPrice(builder.selections[s]!.price) }}</span>
          </button>
          <button v-if="builder.selections[s]" type="button" class="kt__remove" :aria-label="`${stepName(s)} seçimini kaldır`" @click="builder.removeSelection(s)">
            <AtomsIcon name="close" :size="14" />
          </button>
        </li>
      </ol>

      <!-- Seçenekler -->
      <section class="kt__options card">
        <header class="kt__opt-head">
          <h2>{{ stepName(builder.activeStep) }} Seçin</h2>
          <div class="kt__chips">
            <AtomsTag v-if="filters.socket">Soket: {{ filters.socket }}</AtomsTag>
            <AtomsTag v-if="filters.memoryType">Bellek: {{ filters.memoryType }}</AtomsTag>
          </div>
          <AtomsInput v-model="search" type="search" placeholder="Bu adımda ara" class="kt__search" />
        </header>
        <div v-if="status === 'pending'" class="kt__center"><AtomsSpinner /></div>
        <MoleculesEmptyState v-else-if="error" tone="error" icon="alert" title="Parçalar yüklenemedi" :text="error.message" action-label="Tekrar Dene" @action="refresh()" />
        <MoleculesEmptyState v-else-if="!visible.length" icon="cpu" title="Uyumlu parça bulunamadı" text="Önceki seçimlerinizi değiştirerek farklı seçenekleri görebilirsiniz." />
        <ul v-else class="kt__list">
          <li v-for="p in visible" :key="p.id" class="kt__item" :class="{ 'kt__item--selected': builder.selections[builder.activeStep]?.id === p.id }">
            <AtomsImage :src="p.images[0] ?? ''" :alt="p.name" class="kt__img" />
            <div class="kt__info">
              <NuxtLink :to="`/urun/${p.slug}`" target="_blank" class="kt__name">{{ p.name }}</NuxtLink>
              <div class="kt__specs">
                <span v-for="(v, k) in p.specs" v-show="k !== 'Marka' && k !== 'Garanti'" :key="k">{{ k }}: <b>{{ v }}</b></span>
              </div>
            </div>
            <div class="kt__buy">
              <AtomsPrice :value="p.price" />
              <AtomsButton size="sm" :variant="builder.selections[builder.activeStep]?.id === p.id ? 'secondary' : 'primary'" @click="builder.select(builder.activeStep, p)">
                {{ builder.selections[builder.activeStep]?.id === p.id ? 'Seçildi' : 'Seç' }}
              </AtomsButton>
            </div>
          </li>
        </ul>
      </section>

      <!-- Özet -->
      <aside class="kt__summary card">
        <h2>Sistem Özeti</h2>
        <p class="kt__progress">{{ builder.completedCount }} / {{ BUILDER_STEPS.length }} parça seçildi</p>
        <div class="kt__bar"><span :style="{ width: `${(builder.completedCount / BUILDER_STEPS.length) * 100}%` }" /></div>
        <ul v-if="builder.warnings.length" class="kt__warnings">
          <li v-for="w in builder.warnings" :key="w"><AtomsIcon name="alert" :size="16" /> {{ w }}</li>
        </ul>
        <p v-else-if="builder.completedCount > 1" class="kt__ok"><AtomsIcon name="check" :size="16" /> Seçilen parçalar uyumlu</p>
        <div class="kt__total">
          <span>Toplam</span>
          <AtomsPrice :value="builder.total" size="lg" />
        </div>
        <p class="kt__inst">6 x {{ formatPrice(installmentAmount(builder.total)) }}</p>
        <AtomsButton block size="lg" :disabled="!builder.completedCount" @click="addAllToCart">
          <AtomsIcon name="cart" :size="18" /> Tümünü Sepete Ekle
        </AtomsButton>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.kt__head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 16px; }
.kt__head h1 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 24px; }
.kt__head p { margin: 4px 0 0; color: var(--c-muted); }
.kt__grid { display: grid; grid-template-columns: 300px 1fr 300px; gap: 16px; align-items: start; }
.kt__steps { list-style: none; margin: 0; padding: 8px; }
.kt__steps li { position: relative; }
.kt__step { display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: center; width: 100%; padding: 10px; border: 0; border-radius: var(--radius-sm); background: none; text-align: left; cursor: pointer; }
.kt__step:hover { background: var(--c-bg); }
.kt__step--active { background: #fff7ed; box-shadow: inset 3px 0 0 var(--c-primary); }
.kt__num { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--c-bg); font-weight: 700; font-size: 12px; }
.kt__step--done .kt__num { background: var(--c-success); color: #fff; }
.kt__step-text { display: flex; flex-direction: column; min-width: 0; }
.kt__step-text small { color: var(--c-muted); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-right: 20px; }
.kt__step-price { grid-column: 2; font-size: 12px; font-weight: 700; color: var(--c-primary); }
.kt__remove { position: absolute; top: 10px; right: 8px; border: 0; background: none; color: var(--c-muted); cursor: pointer; }
.kt__remove:hover { color: var(--c-danger); }
.kt__options { padding: 16px; min-width: 0; }
.kt__opt-head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.kt__opt-head h2 { margin: 0; font-size: 18px; }
.kt__chips { display: flex; gap: 6px; }
.kt__search { margin-left: auto; max-width: 240px; height: 36px; }
.kt__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; max-height: 70vh; overflow: auto; }
.kt__item { display: grid; grid-template-columns: 72px 1fr auto; gap: 12px; align-items: center; padding: 10px; border: 1px solid var(--c-border); border-radius: var(--radius); }
.kt__item--selected { border-color: var(--c-primary); background: #fff7ed; }
.kt__img { border-radius: var(--radius-sm); }
.kt__name { font-weight: 600; font-size: 13px; }
.kt__name:hover { color: var(--c-primary); }
.kt__specs { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 4px; font-size: 11px; color: var(--c-muted); }
.kt__buy { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.kt__center { display: flex; justify-content: center; padding: 40px; }
.kt__summary { padding: 18px; position: sticky; top: 16px; }
.kt__summary h2 { margin: 0; font-size: 17px; }
.kt__progress { margin: 6px 0; font-size: 12px; color: var(--c-muted); }
.kt__bar { height: 6px; border-radius: 3px; background: var(--c-bg); overflow: hidden; }
.kt__bar span { display: block; height: 100%; background: var(--c-primary); transition: width 0.3s; }
.kt__warnings { list-style: none; margin: 14px 0 0; padding: 10px; border-radius: var(--radius-sm); background: #fef3c7; color: #92400e; font-size: 12px; display: flex; flex-direction: column; gap: 6px; }
.kt__warnings li { display: flex; gap: 6px; }
.kt__ok { display: flex; gap: 6px; align-items: center; margin: 14px 0 0; color: var(--c-success); font-size: 13px; font-weight: 600; }
.kt__total { display: flex; justify-content: space-between; align-items: center; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--c-border); }
.kt__inst { margin: 2px 0 14px; text-align: right; font-size: 12px; color: var(--c-muted); }
@media (max-width: 1279px) {
  .kt__grid { grid-template-columns: 260px 1fr; }
  .kt__summary { grid-column: 1 / -1; position: static; }
}
@media (max-width: 767px) {
  .kt__grid { grid-template-columns: 1fr; }
  .kt__steps { display: flex; overflow-x: auto; padding: 6px; }
  .kt__steps li { flex-shrink: 0; }
  .kt__step { grid-template-columns: 28px auto; }
  .kt__step-text small, .kt__step-price, .kt__remove { display: none; }
  .kt__item { grid-template-columns: 56px 1fr; }
  .kt__buy { grid-column: 1 / -1; flex-direction: row; justify-content: space-between; align-items: center; }
  .kt__search { max-width: none; margin-left: 0; }
}
</style>
