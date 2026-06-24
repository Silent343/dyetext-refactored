<script>
import { Notification } from '../model/notification.entity.js';
import { NotificationService } from '../services/notification.service.js';

export default {
  name: 'notification-management',
  data() {
    return {
      notifications: [],
      loading: true,
      filter: 'all',
      showForm: false,
      editingNotif: null,
      form: { message: '', machine_name: '', severity: 'info' },
      saving: false,
    };
  },
  computed: {
    filteredNotifications() {
      if (this.filter === 'unread') return this.notifications.filter(n => !n.markAsRead && !n.mark_as_read);
      if (this.filter === 'critical') return this.notifications.filter(n => n.severity === 'critical');
      return this.notifications;
    },
    unreadCount() { return this.notifications.filter(n => !n.markAsRead && !n.mark_as_read).length; },
  },
  methods: {
    isRead(n) { return n.markAsRead || n.mark_as_read; },
    severityIcon(s) {
      return { critical: 'pi-exclamation-triangle', warning: 'pi-exclamation-circle', info: 'pi-info-circle', success: 'pi-check-circle' }[s] || 'pi-circle';
    },
    severityLabel(s) {
      return { critical: 'Crítico', warning: 'Advertencia', info: 'Informativo', success: 'Éxito' }[s] || s;
    },
    formatDate(dt) {
      if (!dt) return '—';
      try { return new Date(dt).toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); }
      catch { return dt; }
    },
    async markAsRead(n) {
      const svc = new NotificationService();
      const updated = { ...n, mark_as_read: true, markAsRead: true };
      await svc.update(n.id, updated);
      const idx = this.notifications.findIndex(x => x.id === n.id);
      if (idx !== -1) this.notifications[idx] = updated;
    },
    async markAllRead() {
      const svc = new NotificationService();
      const unread = this.notifications.filter(n => !this.isRead(n));
      await Promise.all(unread.map(n => svc.update(n.id, { ...n, mark_as_read: true, markAsRead: true })));
      this.notifications = this.notifications.map(n => ({ ...n, mark_as_read: true, markAsRead: true }));
      this.$toast.add({ severity: 'success', summary: 'Listo', detail: 'Todas las alertas marcadas como leídas.', life: 2000 });
    },
    async deleteNotif(n) {
      if (!confirm('¿Eliminar esta notificación?')) return;
      const svc = new NotificationService();
      await svc.delete(n.id);
      this.notifications = this.notifications.filter(x => x.id !== n.id);
    },
    openCreate() {
      this.editingNotif = null;
      this.form = { message: '', machine_name: '', severity: 'info' };
      this.showForm = true;
    },
    openEdit(n) {
      this.editingNotif = n;
      this.form = { message: n.message, machine_name: n.machine_name || n.textilMachine || '', severity: n.severity || 'info' };
      this.showForm = true;
    },
    async saveForm() {
      if (!this.form.message.trim()) return;
      this.saving = true;
      const svc = new NotificationService();
      try {
        if (this.editingNotif) {
          const updated = { ...this.editingNotif, message: this.form.message, machine_name: this.form.machine_name, severity: this.form.severity };
          const r = await svc.update(this.editingNotif.id, updated);
          const idx = this.notifications.findIndex(x => x.id === this.editingNotif.id);
          if (idx !== -1) this.notifications[idx] = r.data;
          this.$toast.add({ severity: 'success', summary: 'Actualizada', life: 2500 });
        } else {
          const newN = { message: this.form.message, machine_name: this.form.machine_name, date_time: new Date().toISOString(), severity: this.form.severity, mark_as_read: false };
          const r = await svc.create(newN);
          this.notifications.unshift(r.data);
          this.$toast.add({ severity: 'success', summary: 'Notificación creada', life: 2500 });
        }
        this.showForm = false;
      } catch (e) { this.$toast.add({ severity: 'error', summary: 'Error', life: 3000 }); }
      this.saving = false;
    },
  },
  async created() {
    const svc = new NotificationService();
    try {
      const r = await svc.getAll();
      this.notifications = r.data.sort((a, b) => new Date(b.date_time || b.dateTime) - new Date(a.date_time || a.dateTime));
    } catch (e) { console.error(e); }
    this.loading = false;
  },
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Alertas del sistema
          <span v-if="unreadCount" class="unread-badge-lg">{{ unreadCount }} sin leer</span>
        </h1>
        <p class="page-subtitle">Notificaciones de máquinas y eventos críticos</p>
      </div>
      <div class="header-actions">
        <button class="btn-secondary" @click="markAllRead" v-if="unreadCount">
          <i class="pi pi-check-square"></i> Marcar todo como leído
        </button>
        <button class="btn-primary" @click="openCreate">
          <i class="pi pi-plus"></i> Nueva alerta
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="filter-bar dt-card">
      <button v-for="f in [['all','Todas'], ['unread','Sin leer'], ['critical','Críticas']]" :key="f[0]"
              :class="['filter-btn', { active: filter === f[0] }]"
              @click="filter = f[0]">
        {{ f[1] }}
        <span v-if="f[0] === 'unread' && unreadCount" class="filter-count">{{ unreadCount }}</span>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="empty-state dt-card"><i class="pi pi-spin pi-spinner"></i><p>Cargando alertas…</p></div>

    <!-- Notifications list -->
    <div class="notif-grid" v-else-if="filteredNotifications.length > 0">
      <div v-for="n in filteredNotifications" :key="n.id"
           :class="['notif-card', `sev-bg-${n.severity || 'info'}`, { 'is-read': isRead(n) }]">
        <div class="notif-card-accent" :class="`sev-${n.severity}`"></div>
        <div class="notif-card-body">
          <div class="notif-card-top">
            <div class="notif-card-icon" :class="`sev-${n.severity}`">
              <i :class="['pi', severityIcon(n.severity)]"></i>
            </div>
            <div class="notif-card-content">
              <p class="notif-card-message" :class="{ faded: isRead(n) }">{{ n.message }}</p>
              <div class="notif-card-meta">
                <span class="notif-card-machine" v-if="n.machine_name || n.textilMachine">
                  <i class="pi pi-desktop"></i>
                  {{ n.machine_name || n.textilMachine }}
                </span>
                <span class="severity-chip" :class="`sev-${n.severity}`">{{ severityLabel(n.severity) }}</span>
                <span class="notif-card-time">{{ formatDate(n.date_time || n.dateTime) }}</span>
                <span class="read-chip" v-if="isRead(n)"><i class="pi pi-check"></i> Leída</span>
              </div>
            </div>
          </div>
          <div class="notif-card-actions">
            <button class="btn-icon-sm" @click="markAsRead(n)" v-if="!isRead(n)" title="Marcar como leída">
              <i class="pi pi-eye"></i>
            </button>
            <button class="btn-icon-sm" @click="openEdit(n)" title="Editar">
              <i class="pi pi-pencil"></i>
            </button>
            <button class="btn-icon-sm danger" @click="deleteNotif(n)" title="Eliminar">
              <i class="pi pi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state dt-card">
      <i class="pi pi-bell-slash"></i>
      <p>Sin alertas en esta categoría</p>
    </div>

    <!-- Form overlay -->
    <div class="form-overlay" v-if="showForm" @click.self="showForm = false">
      <div class="form-panel">
        <div class="form-panel-header">
          <h2 class="form-panel-title">{{ editingNotif ? 'Editar alerta' : 'Nueva alerta' }}</h2>
          <button class="close-btn" @click="showForm = false"><i class="pi pi-times"></i></button>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label">Mensaje *</label>
            <textarea class="form-input" v-model="form.message" rows="3" placeholder="Describe el evento o alerta…"></textarea>
          </div>
          <div class="form-grid cols-2">
            <div class="form-field">
              <label class="form-label">Máquina</label>
              <input class="form-input" v-model="form.machine_name" placeholder="Ej. Tintora Gamma"/>
            </div>
            <div class="form-field">
              <label class="form-label">Severidad</label>
              <select class="form-select" v-model="form.severity">
                <option value="info">Informativo</option>
                <option value="warning">Advertencia</option>
                <option value="critical">Crítico</option>
                <option value="success">Éxito</option>
              </select>
            </div>
          </div>
        </div>
        <div class="form-actions">
          <button class="btn-secondary" @click="showForm = false">Cancelar</button>
          <button class="btn-primary" @click="saveForm" :disabled="saving || !form.message.trim()">
            <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-check'"></i>
            {{ saving ? 'Guardando…' : 'Guardar' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.unread-badge-lg {
  display: inline-flex;
  align-items: center;
  background: var(--color-critical-bg);
  color: var(--color-critical);
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  margin-left: 10px;
  letter-spacing: 0.04em;
  vertical-align: middle;
}
.header-actions { display: flex; gap: 10px; }

.filter-bar {
  display: flex; gap: 6px;
  margin-bottom: 16px;
  padding: 10px 14px;
  align-items: center;
}
.filter-btn {
  padding: 6px 16px;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  gap: 6px;
}
.filter-btn:hover { border-color: var(--color-accent); color: var(--color-accent); }
.filter-btn.active { background: var(--color-accent-dim); color: var(--color-accent); border-color: var(--color-accent); }
.filter-count { background: var(--color-critical); color: #fff; border-radius: 999px; font-size: 0.65rem; font-weight: 700; padding: 0 5px; line-height: 1.6; }

.notif-grid { display: flex; flex-direction: column; gap: 8px; }
.notif-card {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--color-border);
  transition: border-color 0.15s;
}
.notif-card:hover { border-color: var(--color-accent); }
.notif-card.is-read { opacity: 0.65; }
.notif-card-accent {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 4px;
}
.notif-card-accent.sev-critical { background: var(--color-critical); }
.notif-card-accent.sev-warning  { background: var(--color-warning); }
.notif-card-accent.sev-info     { background: var(--color-info); }
.notif-card-accent.sev-success  { background: var(--color-success); }

.notif-card-body {
  padding: 14px 16px 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.notif-card-top { display: flex; align-items: flex-start; gap: 12px; flex: 1; min-width: 0; }
.notif-card-icon { font-size: 1.1rem; flex-shrink: 0; margin-top: 2px; }
.notif-card-content { flex: 1; min-width: 0; }
.notif-card-message { font-size: 0.875rem; color: var(--text-primary); line-height: 1.4; margin-bottom: 6px; }
.notif-card-message.faded { color: var(--text-secondary); }
.notif-card-meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.notif-card-machine { font-size: 0.72rem; color: var(--color-accent); font-weight: 600; display: flex; align-items: center; gap: 4px; }
.notif-card-time { font-size: 0.72rem; color: var(--text-muted); }
.severity-chip { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; padding: 1px 7px; border-radius: 999px; }
.severity-chip.sev-critical { background: var(--color-critical-bg); color: var(--color-critical); }
.severity-chip.sev-warning  { background: var(--color-warning-bg); color: var(--color-warning); }
.severity-chip.sev-info     { background: var(--color-info-bg); color: var(--color-info); }
.severity-chip.sev-success  { background: var(--color-success-bg); color: var(--color-success); }
.read-chip { font-size: 0.65rem; color: var(--text-muted); display: flex; align-items: center; gap: 3px; }

.notif-card-actions { display: flex; gap: 6px; flex-shrink: 0; }
.btn-icon-sm {
  background: transparent; border: none;
  color: var(--text-muted); cursor: pointer;
  padding: 6px; border-radius: var(--radius-sm);
  transition: all 0.15s; font-size: 0.85rem;
  display: flex; align-items: center;
}
.btn-icon-sm:hover { background: var(--color-surface-2); color: var(--color-accent); }
.btn-icon-sm.danger:hover { color: var(--color-critical); background: var(--color-critical-bg); }

/* form panel */
.form-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center;
  z-index: 200;
  padding: 20px;
}
.form-panel {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: 28px;
  width: 100%;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: var(--shadow-lg);
}
.form-panel-header { display: flex; align-items: center; justify-content: space-between; }
.form-panel-title { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
.close-btn { background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: 5px; font-size: 1rem; border-radius: var(--radius-sm); }
.form-actions { display: flex; gap: 10px; justify-content: flex-end; padding-top: 8px; border-top: 1px solid var(--color-border); }
</style>
