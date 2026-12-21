<script setup lang="ts">
// Organism: ürün yorumları — puan özeti, yorum listesi (Firestore "reviews"), yorum yazma formu.
import type { Review } from '~/types'

const props = defineProps<{ productId: number; productName: string; rating: number; reviewCount: number }>()
const auth = useAuthStore()
const { requireLogin } = useAuth()
const toast = useToast()
const { add } = useMyReviews()
const fetchProductReviews = useProductReviews()

const reviews = ref<Review[]>([])
const loading = ref(true)
const showForm = ref(false)
const form = reactive({ rating: 0, comment: '' })
const formError = ref<string | null>(null)
const sending = ref(false)

async function load(): Promise<void> {
  loading.value = true
  try {
    reviews.value = await fetchProductReviews(props.productId)
  } catch {
    reviews.value = []
  } finally {
    loading.value = false
  }
}
onMounted(load)
watch(() => props.productId, load)

function openForm(): void {
  if (requireLogin()) showForm.value = true
}

async function submit(): Promise<void> {
  formError.value = null
  if (form.rating === 0) formError.value = 'Lütfen puan verin.'
  else if (form.comment.trim().length < 10) formError.value = 'Yorum en az 10 karakter olmalı.'
  if (formError.value) return
  sending.value = true
  try {
    await add({ productId: props.productId, productName: props.productName, rating: form.rating, comment: form.comment.trim() })
    toast.success('Yorumunuz yayınlandı. Teşekkürler!')
    form.rating = 0
    form.comment = ''
    showForm.value = false
    await load()
  } catch {
    toast.error('Yorum gönderilemedi.')
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section class="rv">
    <div class="rv__summary">
      <div class="rv__score">
        <strong>{{ rating.toFixed(1) }}</strong>
        <AtomsRating :value="rating" :size="18" />
        <span>{{ reviewCount + reviews.length }} değerlendirme</span>
      </div>
      <AtomsButton variant="outline" @click="openForm"><AtomsIcon name="edit" :size="16" /> Yorum Yaz</AtomsButton>
    </div>

    <form v-if="showForm && auth.isLoggedIn" class="rv__form" novalidate @submit.prevent="submit">
      <div class="rv__form-rating">
        <span>Puanınız:</span>
        <AtomsRating :value="form.rating" :size="26" interactive @select="form.rating = $event" />
      </div>
      <AtomsTextarea v-model="form.comment" :rows="4" :maxlength="1000" placeholder="Ürün hakkındaki düşüncelerinizi yazın" :invalid="!!formError" />
      <p v-if="formError" class="rv__error" role="alert">{{ formError }}</p>
      <div class="rv__form-actions">
        <AtomsButton variant="ghost" @click="showForm = false">Vazgeç</AtomsButton>
        <AtomsButton type="submit" :loading="sending">Gönder</AtomsButton>
      </div>
    </form>

    <div v-if="loading" class="rv__loading"><AtomsSpinner /></div>
    <p v-else-if="!reviews.length" class="rv__empty">Bu ürün için henüz yorum yazılmamış. İlk yorumu siz yazın!</p>
    <MoleculesReviewItem v-for="r in reviews" v-else :key="r.id" :review="r" />
  </section>
</template>

<style scoped>
.rv__summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding-bottom: 16px; border-bottom: 1px solid var(--c-border); }
.rv__score { display: flex; align-items: center; gap: 12px; }
.rv__score strong { font-size: 36px; }
.rv__score span { color: var(--c-muted); font-size: 13px; }
.rv__form { margin: 16px 0; padding: 16px; background: var(--c-bg); border-radius: var(--radius); }
.rv__form-rating { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.rv__form-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px; }
.rv__error { margin: 6px 0 0; color: var(--c-danger); font-size: 12px; }
.rv__loading { display: flex; justify-content: center; padding: 24px; }
.rv__empty { color: var(--c-muted); padding: 16px 0; }
</style>
