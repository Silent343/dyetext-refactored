<script>
import { useAuthenticationStore } from '../services/authentication.store.js';
import { SignUpRequest } from '../model/sign-up.request.js';

export default {
  name: 'sign-up',
  data() { return { username: '', password: '', confirmPassword: '', loading: false, error: '' }; },
  methods: {
    async onSignUp() {
      this.error = '';
      if (!this.username || !this.password) return;
      if (this.password !== this.confirmPassword) { this.error = 'Las contraseñas no coinciden.'; return; }
      this.loading = true;
      const store = useAuthenticationStore();
      await store.signUp(new SignUpRequest(this.username, this.password), this.$router);
      this.loading = false;
    }
  }
};
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-brand">
        <img src="../../../public/DyeTex.png" alt="DyeTex" class="auth-logo"/>
        <span class="auth-brand-name">DyeTex</span>
      </div>
      <h1 class="auth-title">{{ $t('signup') }}</h1>
      <p class="auth-sub">{{ $t('signupTxt') }}</p>
      <div v-if="error" class="auth-error">
        <i class="pi pi-exclamation-triangle"></i> {{ error }}
      </div>
      <form @submit.prevent="onSignUp" class="auth-form">
        <div class="form-field">
          <label class="form-label">{{ $t('username') }}</label>
          <input class="form-input" v-model="username" :placeholder="$t('username')" required autocomplete="username"/>
        </div>
        <div class="form-field">
          <label class="form-label">{{ $t('password') }}</label>
          <input class="form-input" type="password" v-model="password" :placeholder="$t('password')" required autocomplete="new-password"/>
        </div>
        <div class="form-field">
          <label class="form-label">Confirmar contraseña</label>
          <input class="form-input" type="password" v-model="confirmPassword" placeholder="Repite tu contraseña" required autocomplete="new-password"/>
        </div>
        <button type="submit" class="btn-primary auth-submit" :disabled="loading">
          <i :class="loading ? 'pi pi-spin pi-spinner' : 'pi pi-user-plus'"></i>
          {{ loading ? 'Creando cuenta…' : $t('signup') }}
        </button>
      </form>
      <p class="auth-switch">¿Ya tienes cuenta? <router-link to="/sign-in">Iniciar sesión</router-link></p>
    </div>
  </div>
</template>

<style scoped>
.auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--color-bg); padding: 20px; }
.auth-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-xl); padding: 40px; width: 100%; max-width: 420px; display: flex; flex-direction: column; gap: 20px; box-shadow: var(--shadow-lg); }
.auth-brand { display: flex; align-items: center; gap: 10px; justify-content: center; margin-bottom: 4px; }
.auth-logo { width: 36px; height: 36px; border-radius: 8px; object-fit: contain; }
.auth-brand-name { font-family: var(--font-display); font-size: 1.3rem; font-weight: 700; color: var(--color-accent); }
.auth-title { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--text-primary); text-align: center; }
.auth-sub { font-size: 0.83rem; color: var(--text-secondary); text-align: center; }
.auth-error { background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.3); border-radius: var(--radius-md); padding: 10px 14px; font-size: 0.82rem; color: #f87171; display: flex; align-items: center; gap: 8px; }
.auth-form { display: flex; flex-direction: column; gap: 14px; }
.auth-submit { width: 100%; justify-content: center; padding: 11px 20px; font-size: 0.9rem; }
.auth-switch { font-size: 0.82rem; color: var(--text-muted); text-align: center; }
.auth-switch a { color: var(--color-accent); font-weight: 600; }
</style>
