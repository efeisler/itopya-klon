<script setup lang="ts">
// Sayfa: Üyelik Bilgilerim / Profilim (CSR). Firestore users/{uid} belgesini günceller.
useSeoMeta({ title: 'Üyelik Bilgilerim', robots: 'noindex' })

const auth = useAuthStore()
const toast = useToast()

const values = reactive({ firstName: '', lastName: '', phone: '' })
watch(
  () => auth.profile,
  (p) => {
    if (p) Object.assign(values, { firstName: p.firstName, lastName: p.lastName, phone: p.phone })
  },
  { immediate: true }
)
const { errors, validate, validateField } = useFormValidation(
  {
    firstName: [rules.required('Ad zorunludur'), rules.minLength(2)],
    lastName: [rules.required('Soyad zorunludur'), rules.minLength(2)],
    phone: [rules.required('Telefon zorunludur'), rules.phone()]
  },
  values
)
const saving = ref(false)

async function save(): Promise<void> {
  if (!validate()) return
  saving.value = true
  try {
    await auth.updateUserProfile({ firstName: values.firstName.trim(), lastName: values.lastName.trim(), phone: values.phone.replace(/\s/g, '') })
    toast.success('Bilgileriniz güncellendi.')
  } catch {
    toast.error('Bilgiler güncellenemedi.')
  } finally {
    saving.value = false
  }
}

const resetSending = ref(false)
async function sendReset(): Promise<void> {
  if (!auth.profile) return
  resetSending.value = true
  try {
    await auth.resetPassword(auth.profile.email)
    toast.success('Şifre değiştirme bağlantısı e-posta adresinize gönderildi.')
  } catch (e) {
    toast.error(authErrorMessage(e))
  } finally {
    resetSending.value = false
  }
}
</script>

<template>
  <div class="acc-page">
    <h1 class="acc-title">Üyelik Bilgilerim</h1>
    <section class="card acc-card">
      <form novalidate class="pf" @submit.prevent="save">
        <div class="pf__grid">
          <MoleculesFormField id="pf-first" v-model="values.firstName" label="Ad" required :error="errors.firstName" @blur="validateField('firstName')" />
          <MoleculesFormField id="pf-last" v-model="values.lastName" label="Soyad" required :error="errors.lastName" @blur="validateField('lastName')" />
          <MoleculesFormField id="pf-email" label="E-posta" hint="E-posta adresi değiştirilemez">
            <AtomsInput id="pf-email" :model-value="auth.profile?.email ?? ''" disabled />
          </MoleculesFormField>
          <MoleculesFormField id="pf-phone" v-model="values.phone" label="Cep Telefonu" type="tel" inputmode="tel" required :error="errors.phone" @blur="validateField('phone')" />
        </div>
        <AtomsButton type="submit" :loading="saving">Bilgilerimi Güncelle</AtomsButton>
      </form>
    </section>
    <section class="card acc-card">
      <h2 class="acc-sub">Şifre Değiştir</h2>
      <p class="muted">Güvenliğiniz için şifre değişikliği e-posta ile gönderilen bağlantı üzerinden yapılır.</p>
      <AtomsButton variant="outline" :loading="resetSending" @click="sendReset">Şifre Değiştirme Bağlantısı Gönder</AtomsButton>
    </section>
    <p v-if="auth.profile" class="muted small">Üyelik tarihi: {{ formatDate(auth.profile.createdAt) }}</p>
  </div>
</template>

<style scoped>
.pf__grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; margin-bottom: 8px; }
.muted { color: var(--c-muted); font-size: 13px; margin: 0 0 12px; }
.small { font-size: 12px; }
@media (max-width: 767px) {
  .pf__grid { grid-template-columns: 1fr; }
}
</style>
