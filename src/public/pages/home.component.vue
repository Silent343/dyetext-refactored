<script>
import { TextileMachineService } from '../../monitoring/services/textilMachine.service.js';
import { TextileMachine } from '../../monitoring/model/textileMachine.entity.js';
import { NotificationService } from '../../alertSystem/services/notification.service.js';

export default {
  name: 'home',
  data() {
    return {
      machines: [],
      notifications: [],
      loading: true,
      textileMachineService: null,
      notificationService: null,
    };
  },
  computed: {
    totalMachines() { return this.machines.length; },
    operationalCount() { return this.machines.filter(m => m.status === 'Operational').length; },
    criticalCount() { return this.machines.filter(m => m.status === 'Critical').length; },
    offlineCount() { return this.machines.filter(m => m.status === 'Offline').length; },
    maintenanceCount() { return this.machines.filter(m => m.status === 'Under Maintenance').length; },
    criticalMachines() { return this.machines.filter(m => m.status === 'Critical' || m.status === 'Offline'); },
    unreadNotifications() { return this.notifications.filter(n => !n.markAsRead); },
    recentNotifications() { return this.notifications.slice(0, 5); },
  },
  methods: {
    statusClass(status) {
      const map = { Operational: 'operational', Critical: 'critical', 'Under Maintenance': 'maintenance', Offline: 'offline' };
      return map[status] || 'offline';
    },
    severityIcon(sev) {
      const map = { critical: 'pi-exclamation-triangle', warning: 'pi-exclamation-circle', info: 'pi-info-circle', success: 'pi-check-circle' };
      return map[sev] || 'pi-circle';
    },
    formatDate(dt) {
      if (!dt) return '—';
      const d = new Date(dt);
      return d.toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    },
    goToMachine(machine) {
      this.$router.push({ name: 'machine-configuration', params: { id: machine.id } });
    },
  },
  async created() {
    this.textileMachineService = new TextileMachineService();
    this.notificationService = new NotificationService();
    try {
      const [machRes, notifRes] = await Promise.all([
        this.textileMachineService.getAll(),
        this.notificationService.getAll(),
      ]);
      this.machines = machRes.data.map(m => new TextileMachine(m));
      this.notifications = notifRes.data.sort((a, b) => new Date(b.date_time || b.dateTime) - new Date(a.date_time || a.dateTime));
    } catch (e) { console.error(e); }
    this.loading = false;
  }
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ $t('welcome-to') }} DyeTex</h1>
        <p class="page-subtitle">Panel de control — Planta de producción textil</p>
      </div>
    </div>

    <!-- KPI row -->
    <div class="kpi-grid">
      <div class="metric-card success">
        <div class="metric-label">Operativas</div>
        <div class="metric-value">{{ operationalCount }}</div>
        <div class="metric-sub">de {{ totalMachines }} máquinas</div>
      </div>
      <div class="metric-card critical">
        <div class="metric-label">En estado crítico</div>
        <div class="metric-value">{{ criticalCount }}</div>
        <div class="metric-sub">requieren atención inmediata</div>
      </div>
      <div class="metric-card warning">
        <div class="metric-label">En mantenimiento</div>
        <div class="metric-value">{{ maintenanceCount }}</div>
        <div class="metric-sub">paradas temporalmente</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Sin conexión</div>
        <div class="metric-value">{{ offlineCount }}</div>
        <div class="metric-sub">máquinas offline</div>
      </div>
    </div>

    <!-- Main content grid -->
    <div class="home-grid">
      <!-- Machines list -->
      <section class="dt-card section-machines">
        <div class="section-header">
          <h2 class="section-title"><i class="pi pi-desktop"></i> Máquinas</h2>
          <router-link to="/machine/monitoring" class="btn-secondary">Ver todas <i class="pi pi-arrow-right"></i></router-link>
        </div>

        <div v-if="loading" class="empty-state"><i class="pi pi-spin pi-spinner"></i><p>Cargando máquinas…</p></div>

        <div v-else-if="machines.length === 0" class="empty-state">
          <i class="pi pi-desktop"></i><p>Sin máquinas registradas</p>
        </div>

        <div v-else class="machine-table">
          <div class="machine-row header-row">
            <span>Nombre</span>
            <span>Número</span>
            <span>Piso / Zona</span>
            <span>Estado</span>
            <span></span>
          </div>
          <div class="machine-row" v-for="m in machines" :key="m.id">
            <span class="machine-name-cell">
              <span class="machine-icon"><i class="pi pi-cog"></i></span>
              {{ m.name }}
            </span>
            <span class="text-secondary">{{ m.serialNumber || m.numberMachine }}</span>
            <span class="text-secondary">Piso {{ m.floor }} · {{ m.zone }}</span>
            <span>
              <span :class="['status-badge', statusClass(m.status)]">{{ m.status }}</span>
            </span>
            <span>
              <button class="btn-icon" @click="goToMachine(m)" title="Configurar">
                <i class="pi pi-cog"></i>
              </button>
            </span>
          </div>
        </div>
      </section>

      <!-- Alerts panel -->
      <section class="dt-card section-alerts">
        <div class="section-header">
          <h2 class="section-title"><i class="pi pi-bell"></i> Alertas recientes
            <span v-if="unreadNotifications.length" class="unread-badge">{{ unreadNotifications.length }}</span>
          </h2>
          <router-link to="/machine/notifications" class="btn-secondary">Ver todas <i class="pi pi-arrow-right"></i></router-link>
        </div>

        <div v-if="recentNotifications.length === 0" class="empty-state">
          <i class="pi pi-check-circle sev-success"></i>
          <p>Sin alertas recientes</p>
        </div>

        <div class="notif-list" v-else>
          <div v-for="n in recentNotifications" :key="n.id"
               :class="['notif-item', n.mark_as_read || n.markAsRead ? 'read' : 'unread']">
            <span :class="['notif-icon', `sev-${n.severity || 'info'}`]">
              <i :class="['pi', severityIcon(n.severity)]"></i>
            </span>
            <div class="notif-body">
              <p class="notif-message">{{ n.message }}</p>
              <div class="notif-meta">
                <span class="notif-machine">{{ n.machine_name || n.textilMachine || n.textileMachine }}</span>
                <span class="notif-time">{{ formatDate(n.date_time || n.dateTime) }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Critical machines highlight -->
    <section class="dt-card critical-section" v-if="criticalMachines.length > 0">
      <div class="section-header">
        <h2 class="section-title critical-title"><i class="pi pi-exclamation-triangle"></i> Máquinas que requieren atención</h2>
      </div>
      <div class="critical-grid">
        <div v-for="m in criticalMachines" :key="m.id" class="critical-card" @click="goToMachine(m)">
          <div class="critical-card-header">
            <span :class="['status-badge', statusClass(m.status)]">{{ m.status }}</span>
            <span class="critical-number">{{ m.serialNumber || m.numberMachine }}</span>
          </div>
          <div class="critical-name">{{ m.name }}</div>
          <div class="critical-location"><i class="pi pi-map-marker"></i> Piso {{ m.floor }} · {{ m.zone }}</div>
          <div class="critical-action">Ver detalles <i class="pi pi-arrow-right"></i></div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
@media (max-width: 1024px) { .kpi-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px)  { .kpi-grid { grid-template-columns: 1fr; } }

.home-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 20px;
  margin-bottom: 20px;
  align-items: start;
}
@media (max-width: 1100px) { .home-grid { grid-template-columns: 1fr; } }

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 12px;
}
.section-title {
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}
.section-title .pi { color: var(--color-accent); }

.unread-badge {
  background: var(--color-critical);
  color: #fff;
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 1px 6px;
  line-height: 1.6;
}

/* machine table */
.machine-table { display: flex; flex-direction: column; }
.machine-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1.5fr 1fr 40px;
  gap: 8px;
  align-items: center;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: 0.83rem;
}
.header-row {
  background: var(--color-surface-2);
  color: var(--text-secondary);
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-radius: var(--radius-md);
  margin-bottom: 4px;
}
.machine-row:not(.header-row):hover { background: var(--color-surface-2); }
.machine-name-cell { display: flex; align-items: center; gap: 8px; font-weight: 500; }
.machine-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-accent-dim);
  border-radius: 6px;
  color: var(--color-accent);
  font-size: 0.8rem;
  flex-shrink: 0;
}
.text-secondary { color: var(--text-secondary); }
.btn-icon {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 5px;
  border-radius: var(--radius-sm);
  transition: all 0.15s;
  display: flex;
  align-items: center;
}
.btn-icon:hover { color: var(--color-accent); background: var(--color-accent-dim); }

/* Notifications */
.notif-list { display: flex; flex-direction: column; gap: 4px; }
.notif-item {
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border-left: 3px solid transparent;
  transition: background 0.15s;
}
.notif-item.unread { background: var(--color-surface-2); border-left-color: var(--color-accent); }
.notif-item:hover { background: var(--color-surface-2); }
.notif-icon { font-size: 1rem; flex-shrink: 0; margin-top: 2px; }
.notif-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.notif-message { font-size: 0.8rem; color: var(--text-primary); line-height: 1.4; }
.notif-meta { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.notif-machine { font-size: 0.7rem; color: var(--color-accent); font-weight: 600; }
.notif-time { font-size: 0.7rem; color: var(--text-muted); }

/* Critical section */
.critical-section { margin-bottom: 0; }
.critical-title { color: var(--color-critical) !important; }
.critical-title .pi { color: var(--color-critical) !important; }
.critical-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}
.critical-card {
  background: var(--color-critical-bg);
  border: 1px solid rgba(255, 77, 109, 0.25);
  border-radius: var(--radius-md);
  padding: 16px;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.critical-card:hover { border-color: var(--color-critical); box-shadow: 0 0 15px rgba(255,77,109,0.2); }
.critical-card-header { display: flex; justify-content: space-between; align-items: center; }
.critical-number { font-size: 0.7rem; color: var(--text-muted); font-family: var(--font-display); }
.critical-name { font-weight: 600; font-size: 0.9rem; color: var(--text-primary); }
.critical-location { font-size: 0.75rem; color: var(--text-secondary); display: flex; align-items: center; gap: 4px; }
.critical-action { font-size: 0.75rem; color: var(--color-critical); font-weight: 600; display: flex; align-items: center; gap: 4px; margin-top: 4px; }
</style>
