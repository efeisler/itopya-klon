<script setup lang="ts">
// Sayfa: Ödeme (CSR, checkout layout). 3 adım: Adres → Kargo → Ödeme. Middleware: giriş şart + sepet dolu.
// Ödeme simülasyondur; kart bilgisinin yalnızca son 4 hanesi siparişe yazılır.
import type { AddressInput } from '~/types'

// layout: false + <NuxtLayout name="checkout">: adım göstergesini layout'un #steps slotuna geçirmek için
definePageMeta({ layout: false, middleware: ['auth', 'cart-not-empty'] })
useSeoMeta({ title: 'Ödeme', robots: 'noindex' })

const checkout = useCheckoutStore()
const cart = useCartStore()
const toast = useToast()
const { list: addressList, loading: addressLoading, error: addressError, load: loadAddresses, save: saveAddressDoc } = useAddresses()

// ---------- 1. Adres ----------
const addressModalOpen = ref(false)
const savingAddress = ref(false)
onMounted(async () => {
  await loadAddresses()
  if (!checkout.address) checkout.address = addressList.value.find((a) => a.isDefault) ?? addressList.value[0] ?? null
})
async function saveAddress(input: AddressInput): Promise<void> {
  savingAddress.value = true
  try {
    await saveAddressDoc(input)
    addressModalOpen.value = false
    checkout.address = addressList.value.find((a) => a.title === input.title && a.line === input.line) ?? checkout.address
    toast.success('Adres kaydedildi.')
  } catch {
    toast.error('Adres kaydedilemedi.')
  } finally {
    savingAddress.value = false
  }
}

// ---------- 3. Ödeme formu ----------
const card = reactive({ holder: '', number: '', expiry: '', cvc: '', agreement: 'false' })
const installments = ref('1')
const { errors, validate, validateField } = useFormValidation(
  {
    holder: [rules.required('Kart üzerindeki isim zorunludur'), rules.minLength(3)],
    number: [rules.required('Kart numarası zorunludur'), rules.cardNumber()],
    expiry: [rules.required('Son kullanma tarihi zorunludur'), rules.expiry()],
    cvc: [rules.required('CVC zorunludur'), rules.digits(3, 'CVC 3 haneli olmalı')],
    agreement: [rules.checked('Mesafeli satış sözleşmesini onaylamalısınız')]
  },
  card
)
const agreement = computed({
  get: () => card.agreement === 'true',
  set: (v: boolean) => {
    card.agreement = String(v)
    validateField('agreement')
  }
})
// Kart numarasını 4'lü gruplara, tarihi AA/YY biçimine otomatik biçimlendir
watch(() => card.number, (v) => {
  const f = v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
  if (f !== v) card.number = f
})
watch(() => card.expiry, (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  const f = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
  if (f !== v) card.expiry = f
})
const installmentOptions = computed(() =>
  [1, 2, 3, 6].map((n) => ({ value: String(n), label: n === 1 ? `Tek Çekim — ${formatPrice(checkout.total)}` : `${n} Taksit — ${n} x ${formatPrice(installmentAmount(checkout.total, n))}` }))
)

async function pay(): Promise<void> {
  if (!validate()) {
    toast.error('Lütfen kart bilgilerini kontrol edin.')
    return
  }
  try {
    const id = await checkout.placeOrder({ method: 'kart', cardLast4: card.number.replace(/\s/g, '').slice(-4), installments: Number(installments.value) })
    await navigateTo({ path: '/siparis-onay', query: { no: id } })
  } catch (e) {
    console.error(e)
    toast.error('Ödeme tamamlanamadı. Lütfen tekrar deneyin.')
  }
}
</script>

<template>
  <NuxtLayout name="checkout">
    <template #steps>
      <MoleculesStepIndicator :steps="[...CHECKOUT_STEPS]" :current="checkout.step" />
    </template>

    <div class="co-grid">
      <div class="co-steps">
        <!-- 1. ADRES -->
        <section class="co-step card" :class="{ 'co-step--active': checkout.step === 0 }">
          <header class="co-step__head" @click="checkout.goTo(0)">
            <h2><span>1</span> Teslimat Adresi</h2>
            <span v-if="checkout.step !== 0 && checkout.address" class="co-step__summary">{{ checkout.address.title }} — {{ checkout.address.district }}/{{ checkout.address.city }}</span>
          </header>
          <div v-if="checkout.step === 0" class="co-step__body">
            <div v-if="addressLoading" class="center"><AtomsSpinner /></div>
            <MoleculesEmptyState v-else-if="addressError" tone="error" icon="alert" :title="addressError" action-label="Tekrar Dene" @action="loadAddresses()" />
            <template v-else>
              <div class="addr-grid" role="radiogroup" aria-label="Teslimat adresi">
                <MoleculesAddressCard
                  v-for="a in addressList"
                  :key="a.id"
                  :address="a"
                  selectable
                  :editable="false"
                  :selected="checkout.address?.id === a.id"
                  @select="checkout.address = a"
                />
                <button type="button" class="addr-new" @click="addressModalOpen = true">
                  <AtomsIcon name="plus" :size="24" /> Yeni Adres Ekle
                </button>
              </div>
              <AtomsButton class="co-next" :disabled="!checkout.address" @click="checkout.goTo(1)">Kargo Seçimine Geç</AtomsButton>
            </template>
          </div>
        </section>

        <!-- 2. KARGO -->
        <section class="co-step card" :class="{ 'co-step--active': checkout.step === 1 }">
          <header class="co-step__head" @click="checkout.goTo(1)">
            <h2><span>2</span> Kargo Seçimi</h2>
            <span v-if="checkout.step > 1" class="co-step__summary">{{ checkout.shipping.label }}</span>
          </header>
          <div v-if="checkout.step === 1" class="co-step__body">
            <div class="ship-list">
              <MoleculesShippingOption v-for="o in SHIPPING_OPTIONS" :key="o.id" v-model="checkout.shippingMethod" :option="o" />
            </div>
            <AtomsButton class="co-next" @click="checkout.goTo(2)">Ödeme Adımına Geç</AtomsButton>
          </div>
        </section>

        <!-- 3. ÖDEME -->
        <section class="co-step card" :class="{ 'co-step--active': checkout.step === 2 }">
          <header class="co-step__head">
            <h2><span>3</span> Ödeme</h2>
          </header>
          <form v-if="checkout.step === 2" class="co-step__body" novalidate @submit.prevent="pay">
            <p class="sim-note"><AtomsIcon name="info" :size="16" /> Bu bir simülasyondur. Test kartı: 4242 4242 4242 4242, ileri bir tarih, herhangi 3 hane.</p>
            <div class="pay-grid">
              <MoleculesFormField id="card-holder" v-model="card.holder" label="Kart Üzerindeki İsim" autocomplete="cc-name" required :error="errors.holder" @blur="validateField('holder')" />
              <MoleculesFormField id="card-number" v-model="card.number" label="Kart Numarası" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" :maxlength="19" required :error="errors.number" @blur="validateField('number')" />
              <MoleculesFormField id="card-exp" v-model="card.expiry" label="Son Kullanma (AA/YY)" inputmode="numeric" autocomplete="cc-exp" placeholder="AA/YY" :maxlength="5" required :error="errors.expiry" @blur="validateField('expiry')" />
              <MoleculesFormField id="card-cvc" v-model="card.cvc" label="CVC" inputmode="numeric" autocomplete="cc-csc" placeholder="000" :maxlength="3" required :error="errors.cvc" @blur="validateField('cvc')" />
            </div>
            <h3 class="inst-title">Taksit Seçenekleri</h3>
            <div class="inst-list">
              <AtomsRadio v-for="o in installmentOptions" :key="o.value" v-model="installments" name="installments" :value="o.value" :label="o.label" />
            </div>
            <AtomsCheckbox v-model="agreement" label="Ön bilgilendirme formunu ve mesafeli satış sözleşmesini okudum, onaylıyorum." />
            <p v-if="errors.agreement" class="field-error" role="alert">{{ errors.agreement }}</p>
            <AtomsButton type="submit" size="lg" class="co-next" :loading="checkout.placing">
              <AtomsIcon name="shield" :size="18" /> {{ formatPrice(checkout.total) }} Öde
            </AtomsButton>
          </form>
        </section>
      </div>

      <OrganismsCheckoutSummary :extra-shipping="checkout.shipping.price">
        <div class="mini-items">
          <div v-for="i in cart.items" :key="i.productId" class="mini-item">
            <AtomsImage :src="i.image" :alt="i.name" />
            <span>{{ i.name }} <small>x{{ i.quantity }}</small></span>
          </div>
        </div>
      </OrganismsCheckoutSummary>
    </div>

    <OrganismsAddressModal :open="addressModalOpen" :saving="savingAddress" @close="addressModalOpen = false" @save="saveAddress" />
  </NuxtLayout>
</template>

<style scoped>
.co-grid { display: grid; grid-template-columns: 1fr 340px; gap: 20px; align-items: start; }
.co-steps { display: flex; flex-direction: column; gap: 12px; }
.co-step__head { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 16px 20px; cursor: pointer; }
.co-step__head h2 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 16px; color: var(--c-muted); }
.co-step__head h2 span { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--c-bg); font-size: 13px; }
.co-step--active .co-step__head h2 { color: var(--c-text); }
.co-step--active .co-step__head h2 span { background: var(--c-primary); color: #fff; }
.co-step__summary { font-size: 13px; color: var(--c-muted); }
.co-step__body { padding: 0 20px 20px; }
.addr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.addr-new { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 140px; border: 2px dashed var(--c-border); border-radius: var(--radius); background: none; color: var(--c-muted); cursor: pointer; font-weight: 600; }
.addr-new:hover { border-color: var(--c-primary); color: var(--c-primary); }
.ship-list { display: flex; flex-direction: column; gap: 10px; }
.co-next { margin-top: 16px; }
.sim-note { display: flex; gap: 8px; align-items: center; padding: 10px 12px; margin: 0 0 16px; border-radius: var(--radius-sm); background: #eff6ff; color: #1e40af; font-size: 12px; }
.pay-grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; }
.inst-title { margin: 8px 0 10px; font-size: 14px; }
.inst-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; font-size: 13px; }
.field-error { margin: 4px 0 0; font-size: 12px; color: var(--c-danger); }
.center { display: flex; justify-content: center; padding: 24px; }
.mini-items { display: flex; flex-direction: column; gap: 8px; max-height: 240px; overflow: auto; margin-bottom: 8px; }
.mini-item { display: grid; grid-template-columns: 44px 1fr; gap: 8px; align-items: center; font-size: 12px; }
.mini-item small { color: var(--c-muted); }
@media (max-width: 1023px) {
  .co-grid { grid-template-columns: 1fr; }
}
@media (max-width: 767px) {
  .addr-grid, .pay-grid { grid-template-columns: 1fr; }
}
</style>
