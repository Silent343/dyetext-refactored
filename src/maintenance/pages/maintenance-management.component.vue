<script>
import { TextileMachineService } from '../../monitoring/services/textilMachine.service.js';
import { MachineInformationService } from '../service/machine-information.service.js';
import { AssignUserService } from '../../assignUsers/services/assign-user.service.js';
import { TextileMachine } from '../../monitoring/model/textileMachine.entity.js';
import { MachineInformation } from '../model/machine-information.entity.js';

export default {
  name: 'maintenance-management',
  data() {
    return {
      machines: [],
      machinesInfo: [],
      users: [],
      selectedMachine: null,
      loading: true,
      showPanel: false,
      showProductionDetail: false,
    };
  },
  computed: {
    selectedInfo() {
      if (!this.selectedMachine) return null;
      return this.machinesInfo.find(i => String(i.id) === String(this.selectedMachine.machineInformationId)) || null;
    },
    responsibleUser() {
      if (!this.selectedInfo) return null;
      return this.users.find(u => String(u.id) === String(this.selectedInfo.user_id || this.selectedInfo.userId)) || null;
    },
    estimatedDaysToFailure() {
      if (!this.selectedInfo) return '—';
      const failures = this.selectedInfo.amountFailure || 0;
      if (failures === 0) return '>30';
      return Math.max(1, Math.floor(30 / failures));
    },
  },
  methods: {
    statusClass(s) {
      return { Operational: 'operational', Critical: 'critical', 'Under Maintenance': 'maintenance', Offline: 'offline' }[s] || 'offline';
    },
    getInfo(m) {
      return this.machinesInfo.find(i => String(i.id) === String(m.machineInformationId)) || null;
    },
    selectMachine(m) {
      this.selectedMachine = m;
      this.showPanel = true;
      this.showProductionDetail = false;
    },
    closePanel() {
      this.showPanel = false;
      this.selectedMachine = null;
      this.showProductionDetail = false;
    },
    getRisk(info) {
      if (!info) return 'low';
      if (info.failureRate > 3 || info.temperature > 76) return 'high';
      if (info.failureRate > 1.5 || info.temperature > 68) return 'medium';
      return 'low';
    },
    getRiskLabel(info) {
      const r = this.getRisk(info);
      return { high: 'Alto riesgo', medium: 'Riesgo medio', low: 'Bajo riesgo' }[r];
    },
  },
  async created() {
    const [mr, ir, ur] = await Promise.all([
      new TextileMachineService().getAll(),
      new MachineInformationService().getAll(),
      new AssignUserService().getAll(),
    ]).catch(e => { console.error(e); return [{ data: [] }, { data: [] }, { data: [] }]; });

    this.machines = mr.data.map(m => new TextileMachine(m));
    this.machinesInfo = ir.data.map(i => new MachineInformation(i));
    this.users = ur.data;
    this.loading = false;
  },
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ $t('option.maintenance') }}</h1>
        <p class="page-subtitle">Estado de activos — Selecciona una máquina para ver su detalle</p>
      </div>
    </div>

    <div class="maint-layout" :class="{ 'panel-open': showPanel }">
      <!-- Asset list -->
      <div class="assets-panel dt-card">
        <div class="assets-header">
          <span class="assets-title">Activos ({{ machines.length }})</span>
        </div>
        <div v-if="loading" class="empty-state"><i class="pi pi-spin pi-spinner"></i></div>
        <div v-else-if="machines.length === 0" class="empty-state"><i class="pi pi-desktop"></i><p>Sin máquinas</p></div>
        <ul class="assets-list" v-else>
          <li v-for="m in machines" :key="m.id"
              class="asset-item"
              :class="{ selected: selectedMachine?.id === m.id }"
              @click="selectMachine(m)">
            <div class="asset-icon">
              <i class="pi pi-cog"></i>
            </div>
            <div class="asset-info">
              <span class="asset-name">{{ m.name }}</span>
              <span class="asset-serial">{{ m.serialNumber || m.numberMachine }}</span>
            </div>
            <div class="asset-right">
              <span :class="['status-badge', statusClass(m.status)]">{{ m.status }}</span>
              <span class="asset-risk" v-if="getInfo(m)" :class="'risk-' + getRisk(getInfo(m))">
                {{ getRiskLabel(getInfo(m)) }}
              </span>
            </div>
          </li>
        </ul>
      </div>

      <!-- Detail panel -->
      <div class="detail-panel dt-card" v-if="showPanel && selectedMachine">
        <div class="detail-header">
          <div>
            <h2 class="detail-title">{{ selectedMachine.name }}</h2>
            <span class="detail-serial">{{ selectedMachine.serialNumber || selectedMachine.numberMachine }}</span>
          </div>
          <div class="detail-header-right">
            <span :class="['status-badge', statusClass(selectedMachine.status)]">{{ selectedMachine.status }}</span>
            <button class="close-btn" @click="closePanel"><i class="pi pi-times"></i></button>
          </div>
        </div>

        <!-- Sensor cards -->
        <div class="sensor-grid" v-if="selectedInfo">
          <div class="sensor-card" :class="{ 'border-critical': selectedInfo.temperature > 75 }">
            <img src="../../../public/temperature.png" alt="Temperature" class="sensor-img"/>
            <div class="sensor-data">
              <span class="sensor-label">Temperatura</span>
              <span class="sensor-val" :class="{ 'sev-critical': selectedInfo.temperature > 75 }">
                {{ selectedInfo.temperature }}°C
              </span>
            </div>
          </div>
          <div class="sensor-card">
            <img src="../../../public/speed.png" alt="Speed" class="sensor-img"/>
            <div class="sensor-data">
              <span class="sensor-label">Velocidad</span>
              <span class="sensor-val">{{ selectedInfo.speed }} RPM</span>
            </div>
          </div>
          <div class="sensor-card" :class="{ 'border-warning': selectedInfo.vibration > 0.5 }">
            <img src="../../../public/vibration.png" alt="Vibration" class="sensor-img"/>
            <div class="sensor-data">
              <span class="sensor-label">Vibración</span>
              <span class="sensor-val" :class="{ 'sev-warning': selectedInfo.vibration > 0.5 }">
                {{ selectedInfo.vibration }} Hz
              </span>
            </div>
          </div>
          <div class="sensor-card">
            <img src="../../../public/energia.png" alt="Energy" class="sensor-img"/>
            <div class="sensor-data">
              <span class="sensor-label">Energía</span>
              <span class="sensor-val">{{ selectedInfo.energy }} kWh</span>
            </div>
          </div>
        </div>

        <!-- Responsible -->
        <div class="detail-section">
          <h3 class="detail-section-title"><i class="pi pi-user"></i> Responsable asignado</h3>
          <div v-if="responsibleUser" class="responsible-card">
            <div class="responsible-avatar">{{ responsibleUser.name?.charAt(0) }}</div>
            <div>
              <p class="responsible-name">{{ responsibleUser.name }}</p>
              <p class="responsible-role">{{ responsibleUser.role }} · {{ responsibleUser.plant }}</p>
            </div>
          </div>
          <p v-else class="text-muted">Sin responsable asignado</p>
        </div>

        <!-- Metrics -->
        <div class="detail-section" v-if="selectedInfo">
          <h3 class="detail-section-title"><i class="pi pi-chart-bar"></i> Métricas diarias</h3>
          <div class="metric-row">
            <div class="mini-metric">
              <span class="mini-label">Progreso del día</span>
              <div class="progress-bar-wrap">
                <div class="progress-bar" :style="{ width: selectedInfo.dayProgress + '%' }"></div>
              </div>
              <span class="mini-val">{{ selectedInfo.dayProgress }}%</span>
            </div>
            <div class="mini-metric">
              <span class="mini-label">Tasa de fallo</span>
              <span class="mini-val" :class="{ 'sev-critical': selectedInfo.failureRate > 3 }">{{ selectedInfo.failureRate }}%</span>
            </div>
            <div class="mini-metric">
              <span class="mini-label">Fallos detectados</span>
              <span class="mini-val" :class="{ 'sev-warning': selectedInfo.amountFailure > 2 }">{{ selectedInfo.amountFailure }}</span>
            </div>
            <div class="mini-metric">
              <span class="mini-label">Días estimados al fallo</span>
              <span class="mini-val sev-info">{{ estimatedDaysToFailure }}</span>
            </div>
          </div>
        </div>

        <!-- Production status toggle -->
        <div class="detail-section">
          <button class="btn-secondary full-width" @click="showProductionDetail = !showProductionDetail">
            <i class="pi pi-chart-line"></i>
            {{ showProductionDetail ? 'Ocultar estado de producción' : 'Ver estado de producción' }}
          </button>
        </div>

        <div class="production-detail" v-if="showProductionDetail && selectedInfo">
          <div class="prod-card">
            <h4>Estado operativo actual</h4>
            <div class="prod-stat"><span>Estado</span><strong :class="'status-badge ' + statusClass(selectedMachine.status)">{{ selectedMachine.status }}</strong></div>
            <div class="prod-stat"><span>Tiempo en operación</span><strong>{{ selectedInfo.timeSpent || selectedInfo.time_spent }}</strong></div>
          </div>
          <div class="prod-card">
            <h4>Diagnóstico rápido</h4>
            <div class="prod-stat"><span>Nivel de riesgo</span><strong :class="'risk-text risk-' + getRisk(selectedInfo)">{{ getRiskLabel(selectedInfo) }}</strong></div>
            <div class="prod-stat"><span>Progreso jornada</span><strong>{{ selectedInfo.dayProgress }}%</strong></div>
          </div>
        </div>

        <!-- Machine actions -->
        <div class="detail-actions">
          <button class="btn-primary" @click="$router.push({ name: 'machine-configuration', params: { id: selectedMachine.id } })">
            <i class="pi pi-sliders-h"></i> Configurar máquina
          </button>
        </div>
      </div>

      <div class="detail-panel dt-card placeholder-panel" v-else-if="!showPanel">
        <div class="empty-state">
          <i class="pi pi-mouse-pointer"></i>
          <p>Selecciona una máquina de la lista para ver su estado detallado</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.maint-layout {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 20px;
  align-items: start;
}
@media (max-width: 900px) { .maint-layout { grid-template-columns: 1fr; } }

.assets-panel { padding: 0; overflow: hidden; }
.assets-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border);
}
.assets-title { font-family: var(--font-display); font-size: 0.85rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }

.assets-list { list-style: none; max-height: calc(100vh - 200px); overflow-y: auto; }
.asset-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  cursor: pointer;
  border-bottom: 1px solid var(--color-border-soft);
  transition: background 0.15s;
}
.asset-item:hover { background: var(--color-surface-2); }
.asset-item.selected { background: var(--color-accent-dim); border-right: 3px solid var(--color-accent); }
.asset-icon {
  width: 36px; height: 36px;
  background: var(--color-surface-2);
  border-radius: var(--radius-md);
  display: flex; align-items: center; justify-content: center;
  color: var(--color-accent);
  font-size: 0.9rem;
  flex-shrink: 0;
}
.asset-item.selected .asset-icon { background: var(--color-accent-dim); }
.asset-info { flex: 1; min-width: 0; }
.asset-name { display: block; font-size: 0.85rem; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.asset-serial { font-size: 0.7rem; color: var(--text-muted); font-family: var(--font-display); }
.asset-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.asset-risk { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
.risk-high { color: var(--color-critical); }
.risk-medium { color: var(--color-warning); }
.risk-low { color: var(--color-success); }

/* Detail panel */
.detail-header {
  display: flex; justify-content: space-between; align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--color-border);
}
.detail-header-right { display: flex; align-items: center; gap: 10px; }
.detail-title { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; }
.detail-serial { font-size: 0.75rem; color: var(--text-muted); font-family: var(--font-display); }
.close-btn { background: transparent; border: none; color: var(--text-secondary); cursor: pointer; font-size: 1rem; padding: 5px; border-radius: var(--radius-sm); }
.close-btn:hover { color: var(--text-primary); background: var(--color-surface-2); }

.sensor-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 20px; }
.sensor-card {
  display: flex; align-items: center; gap: 12px;
  background: var(--color-surface-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 12px;
  transition: border-color 0.15s;
}
.sensor-card.border-critical { border-color: var(--color-critical); }
.sensor-card.border-warning  { border-color: var(--color-warning); }
.sensor-img { width: 48px; height: 48px; object-fit: cover; border-radius: var(--radius-sm); }
.sensor-data { display: flex; flex-direction: column; gap: 2px; }
.sensor-label { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); font-weight: 700; }
.sensor-val { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }

.detail-section { margin-bottom: 16px; }
.detail-section-title { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; margin-bottom: 10px; }
.detail-section-title .pi { color: var(--color-accent); }

.responsible-card { display: flex; align-items: center; gap: 12px; padding: 12px; background: var(--color-surface-2); border-radius: var(--radius-md); }
.responsible-avatar { width: 40px; height: 40px; background: var(--color-accent-dim); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; color: var(--color-accent); font-family: var(--font-display); }
.responsible-name { font-weight: 600; font-size: 0.9rem; }
.responsible-role { font-size: 0.75rem; color: var(--text-secondary); }
.text-muted { color: var(--text-muted); font-size: 0.83rem; }

.metric-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.mini-metric { background: var(--color-surface-2); border-radius: var(--radius-md); padding: 12px; display: flex; flex-direction: column; gap: 6px; }
.mini-label { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); font-weight: 700; }
.mini-val { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
.progress-bar-wrap { height: 4px; background: var(--color-border); border-radius: 2px; overflow: hidden; }
.progress-bar { height: 100%; background: var(--color-accent); border-radius: 2px; transition: width 0.5s ease; }

.full-width { width: 100%; justify-content: center; }

.production-detail { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
.prod-card { background: var(--color-surface-2); border-radius: var(--radius-md); padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.prod-card h4 { font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.04em; }
.prod-stat { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; }
.prod-stat span { color: var(--text-muted); }
.risk-text { font-size: 0.78rem !important; }

.detail-actions { padding-top: 16px; border-top: 1px solid var(--color-border); display: flex; gap: 10px; }
.placeholder-panel { display: flex; align-items: center; justify-content: center; min-height: 300px; }
</style>
