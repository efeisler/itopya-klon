<script setup lang="ts">
// Atom: metin girişi. v-model ile çalışır, hata durumunda kırmızı kenarlık.
withDefaults(
  defineProps<{
    id?: string
    type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'search'
    placeholder?: string
    invalid?: boolean
    disabled?: boolean
    autocomplete?: string
    maxlength?: number
    inputmode?: 'text' | 'numeric' | 'tel' | 'email' | 'search'
  }>(),
  {
    id: undefined,
    type: 'text',
    placeholder: '',
    invalid: false,
    disabled: false,
    autocomplete: undefined,
    maxlength: undefined,
    inputmode: undefined
  }
)

const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ blur: []; focus: []; enter: [] }>()
</script>

<template>
  <input
    :id="id"
    v-model="model"
    class="input"
    :class="{ 'input--invalid': invalid }"
    :type="type"
    :placeholder="placeholder"
    :disabled="disabled"
    :autocomplete="autocomplete"
    :maxlength="maxlength"
    :inputmode="inputmode"
    :aria-invalid="invalid"
    @blur="emit('blur')"
    @focus="emit('focus')"
    @keydown.enter="emit('enter')"
  />
</template>

<style scoped>
.input {
  width: 100%;
  height: 42px;
  padding: 0 12px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  background: #fff;
  color: var(--c-text);
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.input:focus {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px rgba(255, 106, 0, 0.15);
}
.input--invalid {
  border-color: var(--c-danger);
}
.input:disabled {
  background: var(--c-bg);
}
</style>
