// Builder store ("Kendin Topla"): parça seçimi, uyumluluk kuralları ve toplam fiyat. localStorage'da saklanır.
import { defineStore } from 'pinia'
import type { Product } from '~/types'

const STORAGE_KEY = 'itopya-builder'

/** Sihirbaz adımlarının sırası (kategori slug'ları) */
export const BUILDER_STEPS = [
  'islemci',
  'anakart',
  'ram',
  'ekran-karti',
  'ssd',
  'islemci-sogutucular',
  'powersupply',
  'bilgisayar-kasalari'
] as const
export type BuilderStep = (typeof BUILDER_STEPS)[number]

const watt = (s: string | undefined): number => Number((s ?? '').replace(/\D/g, '')) || 0

export const useBuilderStore = defineStore('builder', () => {
  const selections = ref<Partial<Record<BuilderStep, Product>>>({})
  const activeStep = ref<BuilderStep>('islemci')

  const selectedList = computed(() => BUILDER_STEPS.map((s) => selections.value[s]).filter((p): p is Product => !!p))
  const total = computed(() => selectedList.value.reduce((sum, p) => sum + p.price, 0))
  const completedCount = computed(() => selectedList.value.length)

  /** İşlemci veya anakarttan gelen soket kısıtı */
  const socket = computed(() => selections.value.islemci?.specs['Soket'] ?? selections.value.anakart?.specs['Soket'])
  /** Anakart veya RAM'den gelen bellek tipi kısıtı */
  const memoryType = computed(() => selections.value.anakart?.specs['Bellek Tipi'] ?? selections.value.ram?.specs['Bellek Tipi'])

  /** Uyarılar: güç kaynağı yetersizliği, uyumsuz parçalar */
  const warnings = computed<string[]>(() => {
    const list: string[] = []
    const { islemci, anakart, ram, powersupply } = selections.value
    const gpu = selections.value['ekran-karti']
    if (islemci && anakart && islemci.specs['Soket'] !== anakart.specs['Soket']) {
      list.push(`İşlemci (${islemci.specs['Soket']}) ve anakart (${anakart.specs['Soket']}) soketleri uyumsuz.`)
    }
    if (anakart && ram && anakart.specs['Bellek Tipi'] !== ram.specs['Bellek Tipi']) {
      list.push(`Anakart ${anakart.specs['Bellek Tipi']} destekliyor, seçilen RAM ${ram.specs['Bellek Tipi']}.`)
    }
    if (gpu && powersupply && watt(powersupply.specs['Güç']) < watt(gpu.specs['Önerilen PSU'])) {
      list.push(`Ekran kartı için en az ${gpu.specs['Önerilen PSU']} güç kaynağı önerilir.`)
    }
    return list
  })

  /** Sihirbaz API'sine gönderilecek uyumluluk filtreleri */
  function filtersFor(step: BuilderStep): { socket?: string; memoryType?: string } {
    if (step === 'islemci' || step === 'anakart') {
      const other = step === 'islemci' ? selections.value.anakart : selections.value.islemci
      return { socket: other?.specs['Soket'], memoryType: step === 'anakart' ? selections.value.ram?.specs['Bellek Tipi'] : undefined }
    }
    if (step === 'ram') return { memoryType: selections.value.anakart?.specs['Bellek Tipi'] }
    return {}
  }

  function select(step: BuilderStep, product: Product): void {
    selections.value = { ...selections.value, [step]: product }
    const next = BUILDER_STEPS[BUILDER_STEPS.indexOf(step) + 1]
    if (next && !selections.value[next]) activeStep.value = next
    persist()
  }

  function removeSelection(step: BuilderStep): void {
    const copy = { ...selections.value }
    delete copy[step]
    selections.value = copy
    persist()
  }

  function clear(): void {
    selections.value = {}
    activeStep.value = 'islemci'
    persist()
  }

  function persist(): void {
    if (import.meta.client) localStorage.setItem(STORAGE_KEY, JSON.stringify(selections.value))
  }

  function hydrate(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) selections.value = JSON.parse(raw) as Partial<Record<BuilderStep, Product>>
    } catch {
      selections.value = {}
    }
  }

  return {
    selections,
    activeStep,
    selectedList,
    total,
    completedCount,
    socket,
    memoryType,
    warnings,
    filtersFor,
    select,
    removeSelection,
    clear,
    hydrate
  }
})
