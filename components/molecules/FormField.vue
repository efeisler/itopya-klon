<script setup lang="ts">
// Molecule: Label + Input + hata mesajı. Özel kontrol için varsayılan slot kullanılabilir.
withDefaults(
  defineProps<{
    id: string
    label: string
    type?: 'text' | 'email' | 'password' | 'tel' | 'number'
    placeholder?: string
    error?: string | null
    required?: boolean
    autocomplete?: string
    maxlength?: number
    inputmode?: 'text' | 'numeric' | 'tel' | 'email'
    hint?: string
  }>(),
  {
    type: 'text',
    placeholder: '',
    error: null,
    required: false,
    autocomplete: undefined,
    maxlength: undefined,
    inputmode: undefined,
    hint: undefined
  }
)
const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ blur: [] }>()
</script>

<template>
  <div class="field">
    <AtomsLabel :for="id" :required="required">{{ label }}</AtomsLabel>
    <slot :invalid="!!error">
      <AtomsInput
        :id="id"
        v-model="model"
        :type="type"
        :placeholder="placeholder"
        :invalid="!!error"
        :autocomplete="autocomplete"
        :maxlength="maxlength"
        :inputmode="inputmode"
        @blur="emit('blur')"
      />
    </slot>
    <p v-if="error" class="field__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.field { margin-bottom: 14px; }
.field__error { margin: 4px 0 0; font-size: 12px; color: var(--c-danger); }
.field__hint { margin: 4px 0 0; font-size: 12px; color: var(--c-muted); }
</style>
