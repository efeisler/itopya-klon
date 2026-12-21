<script setup lang="ts">
// Atom: ürün kartı rozetleri (Yeni, Kargo Bedava, % indirim...).
withDefaults(defineProps<{ tone?: 'primary' | 'success' | 'danger' | 'dark' | 'muted' }>(), { tone: 'primary' })
</script>

<template>
  <span class="badge" :class="`badge--${tone}`"><slot /></span>
</template>

<style scoped>
.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 700;
  line-height: 18px;
  text-transform: uppercase;
  white-space: nowrap;
}
.badge--primary { background: var(--c-primary); color: #fff; }
.badge--success { background: var(--c-success); color: #fff; }
.badge--danger { background: var(--c-danger); color: #fff; }
.badge--dark { background: var(--c-dark); color: #fff; }
.badge--muted { background: var(--c-bg); color: var(--c-muted); }
</style>
