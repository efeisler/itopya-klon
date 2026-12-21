<script setup lang="ts">
// Atom: çok satırlı metin alanı (yorum, iletişim formu).
withDefaults(defineProps<{ id?: string; rows?: number; placeholder?: string; invalid?: boolean; maxlength?: number }>(), {
  id: undefined,
  rows: 4,
  placeholder: '',
  invalid: false,
  maxlength: undefined
})
const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ blur: [] }>()
</script>

<template>
  <textarea
    :id="id"
    v-model="model"
    class="textarea"
    :class="{ 'textarea--invalid': invalid }"
    :rows="rows"
    :placeholder="placeholder"
    :maxlength="maxlength"
    :aria-invalid="invalid"
    @blur="emit('blur')"
  />
</template>

<style scoped>
.textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  resize: vertical;
}
.textarea:focus { outline: none; border-color: var(--c-primary); }
.textarea--invalid { border-color: var(--c-danger); }
</style>
