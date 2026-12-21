// Catalog store: menü (kategori grupları), kategoriler ve markalar. SSR'da bir kez yüklenip
// Pinia state'i ile istemciye taşınır; her sayfada yeniden istenmez.
import { defineStore } from 'pinia'
import type { Brand, Category, CategoryGroup } from '~/types'

export const useCatalogStore = defineStore('catalog', () => {
  const groups = ref<CategoryGroup[]>([])
  const brands = ref<Brand[]>([])
  const loaded = ref(false)

  const categories = computed<Category[]>(() => groups.value.flatMap((g) => g.categories))
  const builderSlots = computed(() => categories.value.filter((c) => c.isBuilderSlot))

  function categoryBySlug(slug: string): Category | undefined {
    return categories.value.find((c) => c.slug === slug)
  }
  function brandName(slug: string): string {
    return brands.value.find((b) => b.slug === slug)?.name ?? slug
  }

  async function load(): Promise<void> {
    if (loaded.value) return
    const api = useApi()
    const [g, b] = await Promise.all([api.get<CategoryGroup[]>('/category-groups'), api.get<Brand[]>('/brands')])
    groups.value = g
    brands.value = b
    loaded.value = true
  }

  return { groups, brands, loaded, categories, builderSlots, categoryBySlug, brandName, load }
})
