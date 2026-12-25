<script setup lang="ts">
// Sayfa: Şifre sıfırlama (CSR). Firebase sendPasswordResetEmail ile e-posta gönderir.
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({
  title: 'Şifremi Unuttum',
  description: 'Şifrenizi mi unuttunuz? E-posta adresinize şifre sıfırlama bağlantısı gönderelim.',
  ogTitle: 'Şifremi Unuttum | itopya klon',
  ogDescription: 'Şifre sıfırlama bağlantısı alın.',
  robots: 'noindex'
})

const auth = useAuthStore()
const values = reactive({ email: '' })
const { errors, validate, validateField } = useFormValidation({ email: [rules.required('E-posta zorunludur'), rules.email()] }, values)
const loading = ref(false)
const sent = ref(false)
const serverError = ref<string | null>(null)

async function submit(): Promise<void> {
  serverError.value = null
  if (!validate()) return
  loading.value = true
  try {
    await auth.resetPassword(values.email.trim())
    sent.value = true
  } catch (e) {
    // Güvenlik: kullanıcı yoksa bile "gönderildi" de (e-posta varlığı sızdırılmasın)
    if ((e as { code?: string }).code === 'auth/user-not-found') sent.value = true
    else serverError.value = authErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="auth-title">Şifremi Unuttum</h1>
    <template v-if="!sent">
      <p class="auth-sub">Kayıtlı e-posta adresinizi girin, şifre sıfırlama bağlantısı gönderelim.</p>
      <form novalidate @submit.prevent="submit">
        <p v-if="serverError" class="auth-error" role="alert">{{ serverError }}</p>
        <MoleculesFormField id="reset-email" v-model="values.email" label="E-posta Adresi" type="email" autocomplete="email" required :error="errors.email" @blur="validateField('email')" />
        <AtomsButton type="submit" block size="lg" :loading="loading">Sıfırlama Bağlantısı Gönder</AtomsButton>
      </form>
    </template>
    <div v-else class="sent">
      <AtomsIcon name="mail" :size="40" />
      <p><strong>{{ values.email }}</strong> adresi kayıtlıysa şifre sıfırlama bağlantısı gönderildi. Gelen kutunuzu (ve gereksiz klasörünü) kontrol edin.</p>
    </div>
    <AtomsButton to="/giris" variant="ghost" block class="back"><AtomsIcon name="chevron-left" :size="16" /> Girişe Dön</AtomsButton>
  </div>
</template>

<style scoped>
.auth-title { margin: 0; font-size: 22px; }
.auth-sub { margin: 6px 0 20px; color: var(--c-muted); font-size: 13px; }
.auth-error { padding: 10px 12px; margin: 0 0 14px; border-radius: var(--radius-sm); background: #fee2e2; color: var(--c-danger); font-size: 13px; }
.sent { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; padding: 24px 0; color: var(--c-success); }
.sent p { color: var(--c-text); line-height: 1.6; margin: 0; }
.back { margin-top: 12px; }
</style>
