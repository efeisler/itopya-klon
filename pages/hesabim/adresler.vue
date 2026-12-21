<script setup lang="ts">
// Sayfa: Adres Bilgilerim (CSR). Firestore addresses koleksiyonu; ekle/düzenle modalı, silme, varsayılan adres.
import type { Address, AddressInput } from '~/types'

useSeoMeta({ title: 'Adres Bilgilerim', robots: 'noindex' })

const { list, loading, error, load, save, remove } = useAddresses()
const toast = useToast()
onMounted(load)

const modalOpen = ref(false)
const editing = ref<Address | null>(null)
const saving = ref(false)

function openNew(): void {
  editing.value = null
  modalOpen.value = true
}
function openEdit(a: Address): void {
  editing.value = a
  modalOpen.value = true
}
async function onSave(input: AddressInput, id?: string): Promise<void> {
  saving.value = true
  try {
    await save(input, id)
    modalOpen.value = false
    toast.success(id ? 'Adres güncellendi.' : 'Adres eklendi.')
  } catch {
    toast.error('Adres kaydedilemedi.')
  } finally {
    saving.value = false
  }
}
async function onRemove(a: Address): Promise<void> {
  if (!confirm(`"${a.title}" adresini silmek istediğinize emin misiniz?`)) return
  try {
    await remove(a.id)
    toast.success('Adres silindi.')
  } catch {
    toast.error('Adres silinemedi.')
  }
}
</script>

<template>
  <div class="acc-page">
    <header class="ad-head">
      <h1 class="acc-title">Adres Bilgilerim</h1>
      <AtomsButton @click="openNew"><AtomsIcon name="plus" :size="16" /> Yeni Adres Ekle</AtomsButton>
    </header>
    <div v-if="loading" class="ad-grid">
      <AtomsSkeleton v-for="i in 2" :key="i" height="150px" radius="8px" />
    </div>
    <MoleculesEmptyState v-else-if="error" tone="error" icon="alert" :title="error" action-label="Tekrar Dene" @action="load()" />
    <MoleculesEmptyState v-else-if="!list.length" icon="map-pin" title="Kayıtlı adresiniz yok" text="Siparişlerinizi hızlıca tamamlamak için adres ekleyin." action-label="Adres Ekle" @action="openNew" />
    <div v-else class="ad-grid">
      <MoleculesAddressCard v-for="a in list" :key="a.id" :address="a" @edit="openEdit(a)" @remove="onRemove(a)" />
    </div>
    <OrganismsAddressModal :open="modalOpen" :address="editing" :saving="saving" @close="modalOpen = false" @save="onSave" />
  </div>
</template>

<style scoped>
.ad-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; }
.ad-head .acc-title { margin: 0; }
.ad-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
@media (max-width: 767px) {
  .ad-grid { grid-template-columns: 1fr; }
}
</style>
