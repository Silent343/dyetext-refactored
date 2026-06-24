<script>
import { useRouter } from 'vue-router';
import { useAuthenticationStore } from '../services/authentication.store.js';

export default {
  name: 'authentication-section',
  setup() {
    const router = useRouter();
    const store  = useAuthenticationStore();
    return { router, store };
  },
  computed: {
    isSignedIn()     { return this.store.isSignedIn; },
    currentUsername(){ return this.store.currentUsername; },
  },
  methods: {
    onSignOut() { this.store.signOut(this.router); },
    onSignIn()  { this.router.push({ name: 'sign-in' }); },
  }
};
</script>

<template>
  <div class="auth-section">
    <template v-if="isSignedIn">
      <div class="user-pill">
        <div class="user-avatar">{{ currentUsername?.charAt(0)?.toUpperCase() || 'U' }}</div>
        <span class="user-name">{{ currentUsername }}</span>
      </div>
      <button class="signout-btn" @click="onSignOut" title="Cerrar sesión">
        <i class="pi pi-sign-out"></i>
      </button>
    </template>
    <template v-else>
      <button class="btn-secondary signin-btn" @click="onSignIn">
        <i class="pi pi-sign-in"></i> Ingresar
      </button>
    </template>
  </div>
</template>

<style scoped>
.auth-section {
  display: flex;
  align-items: center;
  gap: 8px;
}
.user-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--color-surface-2);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 4px 12px 4px 4px;
}
.user-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-accent), #4ea8de);
  color: #0f1117;
  font-weight: 700;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.user-name {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.signout-btn {
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--text-muted);
  border-radius: var(--radius-md);
  padding: 6px 8px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.15s;
  display: flex;
  align-items: center;
}
.signout-btn:hover {
  border-color: #ef4444;
  color: #ef4444;
  background: rgba(239,68,68,0.08);
}
.signin-btn {
  font-size: 0.82rem;
  padding: 6px 14px;
}
</style>
