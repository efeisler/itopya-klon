<script setup lang="ts">
// Molecule: sekme başlıkları + aktif sekmenin slotu (#<id> adlı slotlar).
defineProps<{ tabs: { id: string; label: string }[] }>()
const active = defineModel<string>({ required: true })
</script>

<template>
  <div class="tabs">
    <div class="tabs__list" role="tablist">
      <button
        v-for="t in tabs"
        :id="`tab-${t.id}`"
        :key="t.id"
        type="button"
        role="tab"
        class="tabs__tab"
        :class="{ 'tabs__tab--active': active === t.id }"
        :aria-selected="active === t.id"
        :aria-controls="`panel-${t.id}`"
        @click="active = t.id"
      >
        {{ t.label }}
      </button>
    </div>
    <div :id="`panel-${active}`" class="tabs__panel" role="tabpanel" :aria-labelledby="`tab-${active}`">
      <slot :name="active" />
    </div>
  </div>
</template>

<style scoped>
.tabs { background: #fff; border-radius: var(--radius); box-shadow: var(--shadow); }
.tabs__list { display: flex; border-bottom: 1px solid var(--c-border); overflow-x: auto; }
.tabs__tab {
  padding: 16px 22px;
  border: 0;
  border-bottom: 3px solid transparent;
  background: none;
  font-weight: 700;
  font-size: 14px;
  color: var(--c-muted);
  cursor: pointer;
  white-space: nowrap;
}
.tabs__tab--active { color: var(--c-primary); border-bottom-color: var(--c-primary); }
.tabs__panel { padding: 20px 24px; }
@media (max-width: 767px) {
  .tabs__tab { padding: 12px 14px; font-size: 13px; }
  .tabs__panel { padding: 16px; }
}
</style>
