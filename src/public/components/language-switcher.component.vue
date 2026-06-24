<script>
export default {
  name: 'language-switcher',
  computed: {
    languages() { return this.$i18n.availableLocales; },
    current()   { return this.$i18n.locale; },
  },
  methods: {
    setLang(lang) { this.$i18n.locale = lang; }
  }
};
</script>

<template>
  <div class="lang-switcher">
    <button
      v-for="lang in languages"
      :key="lang"
      class="lang-btn"
      :class="{ active: current === lang }"
      @click="setLang(lang)"
    >
      {{ lang.toUpperCase() }}
    </button>
  </div>
</template>

<style scoped>
.lang-switcher {
  display: flex;
  gap: 2px;
  background: var(--color-surface-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 3px;
}
.lang-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  padding: 4px 8px;
  border-radius: calc(var(--radius-md) - 2px);
  cursor: pointer;
  transition: all 0.15s;
}
.lang-btn:hover   { color: var(--text-primary); }
.lang-btn.active  { background: var(--color-accent); color: #0f1117; }
</style>
