<script setup lang="ts">
// Sayfa: Kayıt (CSR, auth layout, guest middleware). Firebase Auth + Firestore users belgesi.
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({
  title: 'Üye Ol',
  description: 'itopya klon üyeliği oluşturun; siparişlerinizi takip edin, ürünleri listenize ekleyin.',
  ogTitle: 'Üye Ol | itopya klon',
  ogDescription: 'Ücretsiz itopya klon üyeliği oluşturun.',
  robots: 'noindex'
})

const auth = useAuthStore()
const toast = useToast()

const values = reactive({ firstName: '', lastName: '', email: '', phone: '', password: '', passwordAgain: '', terms: 'false' })
const { errors, validate, validateField } = useFormValidation(
  {
    firstName: [rules.required('Ad zorunludur'), rules.minLength(2)],
    lastName: [rules.required('Soyad zorunludur'), rules.minLength(2)],
    email: [rules.required('E-posta zorunludur'), rules.email()],
    phone: [rules.required('Telefon zorunludur'), rules.phone()],
    password: [rules.required('Şifre zorunludur'), rules.password()],
    passwordAgain: [rules.required('Şifre tekrarı zorunludur'), rules.sameAs(() => values.password)],
    terms: [rules.checked('Üyelik sözleşmesini onaylamalısınız')]
  },
  values
)
const terms = computed({
  get: () => values.terms === 'true',
  set: (v: boolean) => {
    values.terms = String(v)
    validateField('terms')
  }
})
const loading = ref(false)
const serverError = ref<string | null>(null)

async function submit(): Promise<void> {
  serverError.value = null
  if (!validate()) return
  loading.value = true
  try {
    await auth.register({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phone: values.phone.replace(/\s/g, ''),
      password: values.password
    })
    toast.success('Üyeliğiniz oluşturuldu. Hoş geldiniz!')
    await navigateTo('/hesabim')
  } catch (e) {
    serverError.value = authErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="auth-title">Üye Ol</h1>
    <p class="auth-sub">Zaten üye misiniz? <NuxtLink to="/giris">Giriş yapın</NuxtLink></p>
    <form novalidate @submit.prevent="submit">
      <p v-if="serverError" class="auth-error" role="alert">{{ serverError }}</p>
      <div class="row">
        <MoleculesFormField id="reg-first" v-model="values.firstName" label="Ad" autocomplete="given-name" required :error="errors.firstName" @blur="validateField('firstName')" />
        <MoleculesFormField id="reg-last" v-model="values.lastName" label="Soyad" autocomplete="family-name" required :error="errors.lastName" @blur="validateField('lastName')" />
      </div>
      <MoleculesFormField id="reg-email" v-model="values.email" label="E-posta Adresi" type="email" autocomplete="email" required :error="errors.email" @blur="validateField('email')" />
      <MoleculesFormField id="reg-phone" v-model="values.phone" label="Cep Telefonu" type="tel" inputmode="tel" placeholder="5XX XXX XX XX" required :error="errors.phone" @blur="validateField('phone')" />
      <MoleculesFormField
        id="reg-pass"
        v-model="values.password"
        label="Şifre"
        type="password"
        autocomplete="new-password"
        hint="En az 8 karakter, harf ve rakam içermeli"
        required
        :error="errors.password"
        @blur="validateField('password')"
      />
      <MoleculesFormField id="reg-pass2" v-model="values.passwordAgain" label="Şifre Tekrar" type="password" autocomplete="new-password" required :error="errors.passwordAgain" @blur="validateField('passwordAgain')" />
      <AtomsCheckbox v-model="terms" label="Üyelik sözleşmesini ve KVKK aydınlatma metnini okudum, kabul ediyorum." />
      <p v-if="errors.terms" class="field-error" role="alert">{{ errors.terms }}</p>
      <AtomsButton type="submit" block size="lg" :loading="loading" class="submit">Üye Ol</AtomsButton>
    </form>
  </div>
</template>

<style scoped>
.auth-title { margin: 0; font-size: 22px; }
.auth-sub { margin: 6px 0 20px; color: var(--c-muted); font-size: 13px; }
.auth-sub a { color: var(--c-primary); font-weight: 600; }
.auth-error { padding: 10px 12px; margin: 0 0 14px; border-radius: var(--radius-sm); background: #fee2e2; color: var(--c-danger); font-size: 13px; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.field-error { margin: 0; font-size: 12px; color: var(--c-danger); }
.submit { margin-top: 16px; }
</style>
