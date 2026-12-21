<script setup lang="ts">
// Sayfa: İletişim (SSG). Sayfa HTML'i statik; form istemcide doğrulanır ve gönderim simüle edilir.
useSeoMeta({
  title: 'İletişim',
  description: 'Müşteri hizmetleri telefon, e-posta ve iletişim formu.',
  ogTitle: 'İletişim | itopya klon',
  ogDescription: 'Bize ulaşın.'
})

const toast = useToast()
const values = reactive({ name: '', email: '', subject: '', message: '' })
const { errors, validate, validateField, reset } = useFormValidation(
  {
    name: [rules.required('Ad soyad zorunludur'), rules.minLength(3)],
    email: [rules.required('E-posta zorunludur'), rules.email()],
    subject: [rules.required('Konu seçin')],
    message: [rules.required('Mesaj zorunludur'), rules.minLength(20), rules.maxLength(1000)]
  },
  values
)
const subjects = [
  { value: 'siparis', label: 'Siparişim hakkında' },
  { value: 'iade', label: 'İade / değişim' },
  { value: 'teknik', label: 'Teknik destek' },
  { value: 'oneri', label: 'Öneri / şikâyet' }
]
const sending = ref(false)

async function submit(): Promise<void> {
  if (!validate()) return
  sending.value = true
  await new Promise((r) => setTimeout(r, 600)) // gönderim simülasyonu
  sending.value = false
  toast.success('Mesajınız alındı. En kısa sürede dönüş yapacağız.')
  Object.assign(values, { name: '', email: '', subject: '', message: '' })
  reset()
}
</script>

<template>
  <OrganismsInfoPageShell title="İletişim">
    <div class="contact">
      <ul class="contact__info">
        <li><AtomsIcon name="phone" /> <div><strong>Müşteri Hizmetleri</strong><span>0850 000 00 00 (Hafta içi 09:00–18:00)</span></div></li>
        <li><AtomsIcon name="mail" /> <div><strong>E-posta</strong><span>destek@itopya-klon.test</span></div></li>
        <li><AtomsIcon name="map-pin" /> <div><strong>Merkez</strong><span>Örnek Mah. Donanım Cad. No:1, İstanbul</span></div></li>
      </ul>
      <form class="contact__form" novalidate @submit.prevent="submit">
        <h2>Bize Yazın</h2>
        <MoleculesFormField id="c-name" v-model="values.name" label="Ad Soyad" autocomplete="name" required :error="errors.name" @blur="validateField('name')" />
        <MoleculesFormField id="c-email" v-model="values.email" label="E-posta" type="email" autocomplete="email" required :error="errors.email" @blur="validateField('email')" />
        <MoleculesFormField id="c-subject" label="Konu" required :error="errors.subject">
          <AtomsSelect id="c-subject" v-model="values.subject" :options="subjects" placeholder="Konu seçin" :invalid="!!errors.subject" @change="validateField('subject')" />
        </MoleculesFormField>
        <MoleculesFormField id="c-msg" label="Mesajınız" required :error="errors.message" hint="En az 20 karakter">
          <AtomsTextarea id="c-msg" v-model="values.message" :rows="5" :maxlength="1000" :invalid="!!errors.message" @blur="validateField('message')" />
        </MoleculesFormField>
        <AtomsButton type="submit" :loading="sending">Gönder</AtomsButton>
      </form>
    </div>
  </OrganismsInfoPageShell>
</template>

<style scoped>
.contact { display: grid; grid-template-columns: 1fr 1.3fr; gap: 28px; }
.contact__info { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.contact__info li { display: flex; gap: 12px; align-items: flex-start; color: var(--c-primary); }
.contact__info div { display: flex; flex-direction: column; color: var(--c-text); font-size: 13px; }
.contact__form h2 { margin-top: 0 !important; }
@media (max-width: 1023px) {
  .contact { grid-template-columns: 1fr; }
}
</style>
