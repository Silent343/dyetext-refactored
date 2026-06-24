<script>
import { AssignUser } from '../model/assign-user.entity.js';
import { AssignUserService } from '../services/assign-user.service.js';
import { v4 as uuidv4 } from 'uuid';

const ROLES = ['Supervisor', 'Técnico', 'Operario', 'Administrador'];
const PERMISSIONS = ['monitoreo', 'reportes', 'administración', 'solo lectura'];
const PLANTS = ['Planta Norte', 'Planta Sur', 'Planta Este', 'Planta Oeste'];

export default {
  name: 'assign-user-management',
  data() {
    return {
      users: [],
      loading: true,
      showForm: false,
      editingUser: null,
      form: { name: '', email: '', phone: '', start_date: '', plant: '', role: '', permission: '' },
      formErrors: {},
      saving: false,
      roles: ROLES,
      permissions: PERMISSIONS,
      plants: PLANTS,
    };
  },
  methods: {
    openCreate() {
      this.editingUser = null;
      this.form = { name: '', email: '', phone: '', start_date: new Date().toISOString().slice(0,10), plant: PLANTS[0], role: ROLES[1], permission: PERMISSIONS[0] };
      this.formErrors = {};
      this.showForm = true;
    },
    openEdit(u) {
      this.editingUser = u;
      this.form = { name: u.name, email: u.email, phone: u.phone, start_date: u.startDate || u.start_date, plant: u.plant, role: u.role, permission: u.permission };
      this.formErrors = {};
      this.showForm = true;
    },
    validate() {
      const e = {};
      if (!this.form.name.trim()) e.name = 'Requerido';
      if (!this.form.email.trim()) e.email = 'Requerido';
      if (!this.form.role) e.role = 'Requerido';
      this.formErrors = e;
      return Object.keys(e).length === 0;
    },
    async saveForm() {
      if (!this.validate()) return;
      this.saving = true;
      const svc = new AssignUserService();
      try {
        if (this.editingUser) {
          const updated = new AssignUser({ ...this.editingUser, ...this.form });
          const r = await svc.update(this.editingUser.id, updated);
          const idx = this.users.findIndex(u => u.id === this.editingUser.id);
          if (idx !== -1) this.users[idx] = new AssignUser(r.data);
          this.$toast.add({ severity: 'success', summary: 'Actualizado', detail: `${this.form.name} actualizado.`, life: 3000 });
        } else {
          const newU = new AssignUser({ id: uuidv4(), ...this.form });
          const r = await svc.create(newU);
          this.users.push(new AssignUser(r.data));
          this.$toast.add({ severity: 'success', summary: 'Usuario creado', detail: `${this.form.name} agregado.`, life: 3000 });
        }
        this.showForm = false;
      } catch (e) {
        this.$toast.add({ severity: 'error', summary: 'Error', life: 3000 });
      }
      this.saving = false;
    },
    async deleteUser(u) {
      if (!confirm(`¿Eliminar a ${u.name}?`)) return;
      const svc = new AssignUserService();
      await svc.delete(u.id);
      this.users = this.users.filter(x => x.id !== u.id);
      this.$toast.add({ severity: 'success', summary: 'Eliminado', life: 2500 });
    },
    permissionClass(p) {
      const map = { administración: 'perm-admin', reportes: 'perm-reports', monitoreo: 'perm-monitor', 'solo lectura': 'perm-readonly' };
      return map[p] || 'perm-readonly';
    },
    initials(name) { return name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || '?'; },
    avatarColor(name) {
      const colors = ['#00c9a7','#4ea8de','#ffb347','#ff4d6d','#a78bfa'];
      const idx = (name?.charCodeAt(0) || 0) % colors.length;
      return colors[idx];
    },
  },
  async created() {
    const svc = new AssignUserService();
    try {
      const r = await svc.getAll();
      this.users = r.data.map(u => new AssignUser(u));
    } catch (e) { console.error(e); }
    this.loading = false;
  },
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ $t('assignUser.title') }}</h1>
        <p class="page-subtitle">{{ users.length }} usuarios registrados en el sistema</p>
      </div>
      <button class="btn-primary" @click="openCreate">
        <i class="pi pi-plus"></i> {{ $t('assignUser.add') }}
      </button>
    </div>

    <div v-if="loading" class="empty-state dt-card"><i class="pi pi-spin pi-spinner"></i><p>Cargando usuarios…</p></div>
    <div v-else-if="users.length === 0" class="empty-state dt-card">
      <i class="pi pi-users"></i>
      <p>Sin usuarios registrados. Crea el primero.</p>
      <button class="btn-primary" @click="openCreate"><i class="pi pi-plus"></i> Agregar usuario</button>
    </div>

    <div v-else class="users-grid">
      <div v-for="u in users" :key="u.id" class="user-card">
        <div class="user-card-top">
          <div class="user-avatar" :style="{ background: avatarColor(u.name) }">
            {{ initials(u.name) }}
          </div>
          <div class="user-info">
            <h3 class="user-name">{{ u.name }}</h3>
            <span class="user-email">{{ u.email }}</span>
          </div>
          <div class="user-actions">
            <button class="btn-icon-sm" @click="openEdit(u)" title="Editar"><i class="pi pi-pencil"></i></button>
            <button class="btn-icon-sm danger" @click="deleteUser(u)" title="Eliminar"><i class="pi pi-trash"></i></button>
          </div>
        </div>

        <div class="user-details">
          <div class="user-detail-item">
            <i class="pi pi-briefcase"></i>
            <span>{{ u.role }}</span>
          </div>
          <div class="user-detail-item">
            <i class="pi pi-building"></i>
            <span>{{ u.plant }}</span>
          </div>
          <div class="user-detail-item">
            <i class="pi pi-phone"></i>
            <span>{{ u.phone || '—' }}</span>
          </div>
          <div class="user-detail-item">
            <i class="pi pi-calendar"></i>
            <span>Desde {{ u.startDate || u.start_date || '—' }}</span>
          </div>
        </div>

        <div class="user-footer">
          <span :class="['permission-chip', permissionClass(u.permission)]">
            <i class="pi pi-shield"></i>
            {{ u.permission }}
          </span>
        </div>
      </div>
    </div>

    <!-- Form overlay -->
    <div class="form-overlay" v-if="showForm" @click.self="showForm = false">
      <div class="form-panel">
        <div class="form-panel-header">
          <h2 class="form-panel-title">{{ editingUser ? 'Editar usuario' : 'Nuevo usuario' }}</h2>
          <button class="close-btn" @click="showForm = false"><i class="pi pi-times"></i></button>
        </div>
        <div class="form-grid cols-2">
          <div class="form-field">
            <label class="form-label">Nombre completo *</label>
            <input class="form-input" v-model="form.name" :class="{ error: formErrors.name }"/>
            <span class="field-error" v-if="formErrors.name">{{ formErrors.name }}</span>
          </div>
          <div class="form-field">
            <label class="form-label">Email *</label>
            <input class="form-input" type="email" v-model="form.email" :class="{ error: formErrors.email }"/>
            <span class="field-error" v-if="formErrors.email">{{ formErrors.email }}</span>
          </div>
          <div class="form-field">
            <label class="form-label">Teléfono</label>
            <input class="form-input" v-model="form.phone" placeholder="9XXXXXXXX"/>
          </div>
          <div class="form-field">
            <label class="form-label">Fecha de inicio</label>
            <input class="form-input" type="date" v-model="form.start_date"/>
          </div>
          <div class="form-field">
            <label class="form-label">Planta</label>
            <select class="form-select" v-model="form.plant">
              <option v-for="p in plants" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">Rol *</label>
            <select class="form-select" v-model="form.role" :class="{ error: formErrors.role }">
              <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
            </select>
            <span class="field-error" v-if="formErrors.role">{{ formErrors.role }}</span>
          </div>
          <div class="form-field" style="grid-column: span 2">
            <label class="form-label">Permisos</label>
            <select class="form-select" v-model="form.permission">
              <option v-for="p in permissions" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
        </div>
        <div class="form-actions">
          <button class="btn-secondary" @click="showForm = false">Cancelar</button>
          <button class="btn-primary" @click="saveForm" :disabled="saving">
            <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-check'"></i>
            {{ saving ? 'Guardando…' : (editingUser ? 'Actualizar' : 'Crear usuario') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.users-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }

.user-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: border-color 0.2s;
}
.user-card:hover { border-color: var(--color-accent); }

.user-card-top { display: flex; align-items: flex-start; gap: 12px; }
.user-avatar {
  width: 44px; height: 44px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f1117;
  flex-shrink: 0;
}
.user-info { flex: 1; min-width: 0; }
.user-name { font-family: var(--font-display); font-size: 0.95rem; font-weight: 700; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.user-email { font-size: 0.75rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
.user-actions { display: flex; gap: 4px; flex-shrink: 0; }

.user-details { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.user-detail-item { display: flex; align-items: center; gap: 6px; font-size: 0.78rem; color: var(--text-secondary); }
.user-detail-item .pi { color: var(--text-muted); font-size: 0.75rem; }

.user-footer { padding-top: 10px; border-top: 1px solid var(--color-border); }
.permission-chip {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.perm-admin   { background: rgba(167, 139, 250, 0.15); color: #a78bfa; }
.perm-reports { background: rgba(78, 168, 222, 0.15);  color: var(--color-info); }
.perm-monitor { background: var(--color-accent-dim);   color: var(--color-accent); }
.perm-readonly{ background: var(--color-offline-bg);   color: var(--color-offline); }

.btn-icon-sm { background: transparent; border: none; color: var(--text-muted); cursor: pointer; padding: 6px; border-radius: var(--radius-sm); transition: all 0.15s; font-size: 0.85rem; display: flex; align-items: center; }
.btn-icon-sm:hover { background: var(--color-surface-2); color: var(--color-accent); }
.btn-icon-sm.danger:hover { color: var(--color-critical); background: var(--color-critical-bg); }

.form-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 20px; }
.form-panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-xl); padding: 28px; width: 100%; max-width: 560px; display: flex; flex-direction: column; gap: 20px; box-shadow: var(--shadow-lg); }
.form-panel-header { display: flex; align-items: center; justify-content: space-between; }
.form-panel-title { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
.close-btn { background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: 5px; font-size: 1rem; border-radius: var(--radius-sm); }
.form-actions { display: flex; gap: 10px; justify-content: flex-end; padding-top: 8px; border-top: 1px solid var(--color-border); }
.form-input.error, .form-select.error { border-color: var(--color-critical); }
.field-error { font-size: 0.72rem; color: var(--color-critical); }
</style>
