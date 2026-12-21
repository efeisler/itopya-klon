<script setup lang="ts">
// Organism: adres ekle/düzenle penceresi. Doğrulamadan geçen formu "save" ile üst bileşene verir.
import type { Address, AddressInput } from '~/types'

const props = defineProps<{ open: boolean; address?: Address | null; saving?: boolean }>()
const emit = defineEmits<{ close: []; save: [input: AddressInput, id?: string] }>()

const CITIES = ['Adana', 'Ankara', 'Antalya', 'Bursa', 'Diyarbakır', 'Eskişehir', 'Gaziantep', 'İstanbul', 'İzmir', 'Kayseri', 'Kocaeli', 'Konya', 'Mersin', 'Samsun', 'Trabzon']
const cityOptions = CITIES.map((c) => ({ value: c, label: c }))

const empty = (): Record<'title' | 'fullName' | 'phone' | 'city' | 'district' | 'line' | 'postalCode', string> => ({
  title: '',
  fullName: '',
  phone: '',
  city: '',
  district: '',
  line: '',
  postalCode: ''
})
const values = reactive(empty())
const isDefault = ref(false)

const { errors, validate, validateField, reset } = useFormValidation(
  {
    title: [rules.required('Adres başlığı zorunludur'), rules.maxLength(30)],
    fullName: [rules.required('Ad soyad zorunludur'), rules.minLength(3)],
    phone: [rules.required('Telefon zorunludur'), rules.phone()],
    city: [rules.required('İl seçin')],
    district: [rules.required('İlçe zorunludur')],
    line: [rules.required('Adres zorunludur'), rules.minLength(10)],
    postalCode: [rules.required('Posta kodu zorunludur'), rules.digits(5, 'Posta kodu 5 haneli olmalı')]
  },
  values
)

watch(
  () => props.open,
  (open) => {
    if (!open) return
    reset()
    const a = props.address
    Object.assign(values, a ? { title: a.title, fullName: a.fullName, phone: a.phone, city: a.city, district: a.district, line: a.line, postalCode: a.postalCode } : empty())
    isDefault.value = a?.isDefault ?? false
  },
  { immediate: true }
)

function submit(): void {
  if (!validate()) return
  emit('save', { ...values, phone: values.phone.replace(/\s/g, ''), isDefault: isDefault.value }, props.address?.id)
}
</script>

<template>
  <MoleculesModalShell :open="open" :title="address ? 'Adresi Düzenle' : 'Yeni Adres Ekle'" width="620px" @close="emit('close')">
    <form class="am" novalidate @submit.prevent="submit">
      <div class="am__grid">
        <MoleculesFormField id="addr-title" v-model="values.title" label="Adres Başlığı" placeholder="Ev, İş..." required :error="errors.title" @blur="validateField('title')" />
        <MoleculesFormField id="addr-name" v-model="values.fullName" label="Ad Soyad" autocomplete="name" required :error="errors.fullName" @blur="validateField('fullName')" />
        <MoleculesFormField id="addr-phone" v-model="values.phone" label="Cep Telefonu" type="tel" placeholder="5XX XXX XX XX" inputmode="tel" required :error="errors.phone" @blur="validateField('phone')" />
        <MoleculesFormField id="addr-city" label="İl" required :error="errors.city">
          <AtomsSelect id="addr-city" v-model="values.city" :options="cityOptions" placeholder="İl seçin" :invalid="!!errors.city" @change="validateField('city')" />
        </MoleculesFormField>
        <MoleculesFormField id="addr-district" v-model="values.district" label="İlçe" required :error="errors.district" @blur="validateField('district')" />
        <MoleculesFormField id="addr-postal" v-model="values.postalCode" label="Posta Kodu" inputmode="numeric" :maxlength="5" required :error="errors.postalCode" @blur="validateField('postalCode')" />
      </div>
      <MoleculesFormField id="addr-line" label="Adres" required :error="errors.line">
        <AtomsTextarea id="addr-line" v-model="values.line" :rows="3" placeholder="Mahalle, cadde, sokak, bina ve daire no" :invalid="!!errors.line" @blur="validateField('line')" />
      </MoleculesFormField>
      <AtomsCheckbox v-model="isDefault" label="Varsayılan adresim olarak kaydet" />
      <div class="am__actions">
        <AtomsButton variant="outline" @click="emit('close')">Vazgeç</AtomsButton>
        <AtomsButton type="submit" :loading="saving">Kaydet</AtomsButton>
      </div>
    </form>
  </MoleculesModalShell>
</template>

<style scoped>
.am__grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; }
.am__actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
@media (max-width: 767px) {
  .am__grid { grid-template-columns: 1fr; }
}
</style>
