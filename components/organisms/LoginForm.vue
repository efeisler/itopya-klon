<script setup lang="ts">
// Organism: giriş formu. Hem /giris sayfasında hem giriş modalında kullanılır.
const emit = defineEmits<{ success: [] }>()
const auth = useAuthStore()
const toast = useToast()

const values = reactive({ email: '', password: '' })
const { errors, validate, validateField } = useFormValidation(
  { email: [rules.required('E-posta zorunludur'), rules.email()], password: [rules.required('Şifre zorunludur')] },
  values
)
const loading = ref(false)
const serverError = ref<string | null>(null)

async function submit(): Promise<void> {
  serverError.value = null
  if (!validate()) return
  loading.value = true
  try {
    await auth.login(values.email.trim(), values.password)
    toast.success('Giriş başarılı. Hoş geldiniz!')
    emit('success')
  } catch (e) {
    serverError.value = authErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="lf" novalidate @submit.prevent="submit">
    <p v-if="serverError" class="lf__error" role="alert"><AtomsIcon name="alert" :size="16" /> {{ serverError }}</p>
    <MoleculesFormField
      id="login-email"
      v-model="values.email"
      label="E-posta Adresi"
      type="email"
      autocomplete="email"
      required
      :error="errors.email"
      @blur="validateField('email')"
    />
    <MoleculesFormField
      id="login-password"
      v-model="values.password"
      label="Şifre"
      type="password"
      autocomplete="current-password"
      required
      :error="errors.password"
      @blur="validateField('password')"
    />
    <div class="lf__row">
      <NuxtLink to="/sifre-sifirlama" class="lf__link">Şifremi Unuttum</NuxtLink>
    </div>
    <AtomsButton type="submit" block size="lg" :loading="loading">Giriş Yap</AtomsButton>
    <AtomsDivider text="veya" />
    <AtomsButton to="/kayit" variant="outline" block>Hesap Oluştur</AtomsButton>
  </form>
</template>

<style scoped>
.lf__error {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 10px 12px;
  margin: 0 0 14px;
  border-radius: var(--radius-sm);
  background: #fee2e2;
  color: var(--c-danger);
  font-size: 13px;
}
.lf__row { display: flex; justify-content: flex-end; margin: -4px 0 16px; }
.lf__link { font-size: 13px; color: var(--c-primary); }
</style>
