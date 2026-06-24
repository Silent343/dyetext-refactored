<script>
import { ProfileService } from '../services/profile.services.js';

export default {
  name: 'profile-management',
  data() {
    return {
      profile: {},
      original: {},
      editing: false,
      saving: false,
      loading: true,
    };
  },
  methods: {
    async save() {
      this.saving = true;
      const svc = new ProfileService();
      try {
        await svc.updateProfile(this.profile.id, this.profile);
        this.original = { ...this.profile };
        this.editing = false;
        this.$toast.add({ severity: 'success', summary: 'Perfil actualizado', detail: 'Los cambios fueron guardados.', life: 3000 });
      } catch (e) {
        this.$toast.add({ severity: 'error', summary: 'Error', life: 3000 });
      }
      this.saving = false;
    },
    cancel() { this.profile = { ...this.original }; this.editing = false; },
    initials(name) { return name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || 'US'; },
  },
  async created() {
    const svc = new ProfileService();
    try {
      this.profile = await svc.getProfile('profile-001') || await svc.getProfile('1');
      this.original = { ...this.profile };
    } catch (e) { console.error(e); }
    this.loading = false;
  },
};
</script>

<template>
  <div class="page-container profile-page">
    <div class="page-header">
      <h1 class="page-title">Mi perfil</h1>
    </div>

    <div v-if="loading" class="empty-state dt-card"><i class="pi pi-spin pi-spinner"></i></div>

    <div v-else class="profile-layout">
      <!-- Avatar card -->
      <div class="avatar-card dt-card">
        <div class="big-avatar">{{ initials(profile.full_name) }}</div>
        <h2 class="avatar-name">{{ profile.full_name }}</h2>
        <p class="avatar-role">{{ profile.role }}</p>
        <p class="avatar-plant">{{ profile.plant }}</p>
        <div class="membership-chip" :class="profile.membership_active ? 'active' : 'inactive'">
          <i :class="profile.membership_active ? 'pi pi-check-circle' : 'pi pi-times-circle'"></i>
          {{ profile.membership_active ? 'Suscripción activa' : 'Sin suscripción' }}
        </div>
      </div>

      <!-- Info form -->
      <div class="info-card dt-card">
        <div class="info-header">
          <h3 class="info-title">Información personal</h3>
          <button v-if="!editing" class="btn-secondary" @click="editing = true">
            <i class="pi pi-pencil"></i> Editar
          </button>
        </div>

        <div class="form-grid cols-2">
          <div class="form-field">
            <label class="form-label">Nombre completo</label>
            <input class="form-input" v-model="profile.full_name" :disabled="!editing" :class="{ active: editing }"/>
          </div>
          <div class="form-field">
            <label class="form-label">Email</label>
            <input class="form-input" v-model="profile.email" :disabled="!editing" :class="{ active: editing }"/>
          </div>
          <div class="form-field">
            <label class="form-label">Teléfono</label>
            <input class="form-input" v-model="profile.phone" :disabled="!editing" :class="{ active: editing }"/>
          </div>
          <div class="form-field">
            <label class="form-label">Rol</label>
            <input class="form-input" v-model="profile.role" :disabled="!editing" :class="{ active: editing }"/>
          </div>
        </div>

        <div class="info-actions" v-if="editing">
          <button class="btn-secondary" @click="cancel">Cancelar</button>
          <button class="btn-primary" @click="save" :disabled="saving">
            <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-save'"></i>
            {{ saving ? 'Guardando…' : 'Guardar cambios' }}
          </button>
        </div>
      </div>

      <!-- Account card -->
      <div class="account-card dt-card">
        <h3 class="info-title">Cuenta</h3>
        <div class="account-item">
          <div class="account-item-left">
            <i class="pi pi-lock"></i>
            <div>
              <p class="account-item-label">Contraseña</p>
              <p class="account-item-sub">Actualiza tu contraseña periódicamente</p>
            </div>
          </div>
          <button class="btn-secondary" @click="$toast.add({ severity: 'info', summary: 'Próximamente', detail: 'Cambio de contraseña disponible pronto.', life: 3000 })">
            Cambiar
          </button>
        </div>
        <div class="account-item">
          <div class="account-item-left">
            <i class="pi pi-credit-card" :class="profile.membership_active ? 'sev-success' : 'sev-critical'"></i>
            <div>
              <p class="account-item-label">Plan</p>
              <p class="account-item-sub">{{ profile.membership_active ? 'Plan Enterprise activo' : 'Sin plan activo' }}</p>
            </div>
          </div>
          <router-link to="/user/subscription" class="btn-secondary">Gestionar</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-page { max-width: 900px; }
.profile-layout { display: grid; grid-template-columns: 280px 1fr; grid-template-rows: auto auto; gap: 20px; align-items: start; }
@media (max-width: 768px) { .profile-layout { grid-template-columns: 1fr; } }

.avatar-card { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 28px 20px; grid-row: span 2; }
.big-avatar { width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--color-accent), #4ea8de); display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 1.8rem; font-weight: 700; color: #0f1117; margin-bottom: 8px; }
.avatar-name { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; text-align: center; }
.avatar-role { font-size: 0.82rem; color: var(--color-accent); font-weight: 600; }
.avatar-plant { font-size: 0.78rem; color: var(--text-muted); }
.membership-chip { display: flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 999px; font-size: 0.72rem; font-weight: 700; margin-top: 8px; }
.membership-chip.active { background: var(--color-success-bg); color: var(--color-success); }
.membership-chip.inactive { background: var(--color-critical-bg); color: var(--color-critical); }

.info-card { }
.info-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid var(--color-border); }
.info-title { font-family: var(--font-display); font-size: 0.95rem; font-weight: 700; color: var(--text-primary); }
.form-input.active { border-color: var(--color-accent); }
.info-actions { display: flex; gap: 10px; justify-content: flex-end; padding-top: 14px; border-top: 1px solid var(--color-border); margin-top: 8px; }

.account-card { }
.account-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--color-border-soft); }
.account-item:last-child { border-bottom: none; }
.account-item-left { display: flex; align-items: center; gap: 12px; }
.account-item-left .pi { font-size: 1.2rem; color: var(--text-secondary); width: 24px; }
.account-item-label { font-size: 0.875rem; font-weight: 600; color: var(--text-primary); }
.account-item-sub { font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }
</style>
