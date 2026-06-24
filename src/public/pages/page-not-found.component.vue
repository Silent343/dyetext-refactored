<script setup>
import { useRoute, useRouter } from 'vue-router';
const route = useRoute();
const router = useRouter();
</script>

<template>
  <div class="not-found-page">
    <div class="not-found-card">
      <div class="not-found-code">404</div>
      <div class="not-found-icon">
        <i class="pi pi-exclamation-circle"></i>
      </div>
      <h1 class="not-found-title">Página no encontrada</h1>
      <p class="not-found-msg">
        La ruta <code class="not-found-path">{{ route.path }}</code> no existe en DyeTex.
      </p>
      <button class="btn-primary not-found-btn" @click="router.push('/home')">
        <i class="pi pi-home"></i>
        Volver al inicio
      </button>
    </div>
  </div>
</template>

<style scoped>
.not-found-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
  padding: 20px;
}
.not-found-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: 60px 40px;
  text-align: center;
  max-width: 480px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-lg);
}
.not-found-code {
  font-family: var(--font-display);
  font-size: 6rem;
  font-weight: 800;
  color: var(--color-accent);
  line-height: 1;
  opacity: 0.8;
  letter-spacing: -4px;
}
.not-found-icon {
  font-size: 2rem;
  color: var(--text-muted);
}
.not-found-title {
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text-primary);
}
.not-found-msg {
  font-size: 0.88rem;
  color: var(--text-secondary);
  line-height: 1.6;
}
.not-found-path {
  background: var(--color-surface-alt);
  border-radius: 4px;
  padding: 2px 7px;
  font-family: monospace;
  color: var(--color-accent);
  font-size: 0.85rem;
}
.not-found-btn {
  margin-top: 8px;
  padding: 11px 28px;
}
</style>
