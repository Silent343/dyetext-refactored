<script>
import { TextileMachineService } from '../services/textilMachine.service.js';
import { MachineInformationService } from '../../maintenance/service/machine-information.service.js';
import { TextileMachine } from '../model/textileMachine.entity.js';
import { MachineInformation } from '../../maintenance/model/machine-information.entity.js';

const STATUS_OPTIONS = ['Operational', 'Under Maintenance', 'Offline', 'Critical'];
const TYPE_OPTIONS = ['Tejedora', 'Tintora', 'Cortadora', 'Acabadora', 'Planchadora', 'Otro'];

export default {
  name: 'textilMachine-management',
  data() {
    return {
      machines: [],
      machinesInfo: [],
      loading: true,
      showCreateForm: false,
      selectedMachine: null,
      form: { name: '', numberMachine: '', floor: '', zone: '', type: '', status: 'Operational' },
      formErrors: {},
      saving: false,
    };
  },
  computed: {
    statusOptions() { return STATUS_OPTIONS; },
    typeOptions() { return TYPE_OPTIONS; },
    machineWithInfo() {
      return this.machines.map(m => ({
        ...m,
        info: this.machinesInfo.find(i => i.id === m.machineInformationId) || null,
      }));
    },
  },
  methods: {
    statusClass(s) {
      return { Operational: 'operational', Critical: 'critical', 'Under Maintenance': 'maintenance', Offline: 'offline' }[s] || 'offline';
    },
    goToConfig(m) {
      this.$router.push({ name: 'machine-configuration', params: { id: m.id } });
    },
    openCreate() {
      this.form = { name: '', numberMachine: '', floor: '', zone: '', type: 'Tejedora', status: 'Operational' };
      this.formErrors = {};
      this.showCreateForm = true;
    },
    validateForm() {
      const errs = {};
      if (!this.form.name.trim()) errs.name = 'Requerido';
      if (!this.form.numberMachine.trim()) errs.numberMachine = 'Requerido';
      if (!this.form.floor.trim()) errs.floor = 'Requerido';
      if (!this.form.zone.trim()) errs.zone = 'Requerido';
      if (!this.form.type) errs.type = 'Requerido';
      this.formErrors = errs;
      return Object.keys(errs).length === 0;
    },
    async submitCreate() {
      if (!this.validateForm()) return;
      this.saving = true;
      try {
        const machInfoService = new MachineInformationService();
        const newInfo = {
          time_spent: '00:00:00',
          day_progress: 0,
          failure_rate: 0,
          amount_failure: 0,
          user_id: 'user-001',
          temperature: parseFloat((Math.random() * 20 + 60).toFixed(1)),
          vibration: parseFloat((Math.random() * 0.3 + 0.1).toFixed(2)),
          energy: parseFloat((Math.random() * 150 + 100).toFixed(1)),
          speed: Math.floor(Math.random() * 600 + 700),
        };
        const infoResp = await machInfoService.create(newInfo);
        const machService = new TextileMachineService();
        const newMach = {
          machine_information_id: infoResp.data.id,
          name: this.form.name,
          asset_type: this.form.type,
          status: this.form.status,
          number_machine: this.form.numberMachine,
          floor: this.form.floor,
          zone: this.form.zone,
          date_installation: new Date().toISOString().slice(0, 10),
        };
        const machResp = await machService.create(newMach);
        this.machines.push(new TextileMachine(machResp.data));
        this.machinesInfo.push(infoResp.data);
        this.showCreateForm = false;
        this.$toast.add({ severity: 'success', summary: 'Máquina creada', detail: `${this.form.name} registrada exitosamente.`, life: 3000 });
      } catch (e) {
        this.$toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear la máquina.', life: 4000 });
      }
      this.saving = false;
    },
    async deleteMachine(m) {
      if (!confirm(`¿Eliminar "${m.name}"? Esta acción no se puede deshacer.`)) return;
      try {
        const svc = new TextileMachineService();
        await svc.delete(m.id);
        this.machines = this.machines.filter(x => x.id !== m.id);
        this.$toast.add({ severity: 'success', summary: 'Eliminada', detail: `${m.name} eliminada.`, life: 3000 });
      } catch (e) {
        this.$toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar.', life: 4000 });
      }
    },
    getInfo(m) {
      return this.machinesInfo.find(i => i.id === m.machineInformationId) || null;
    },
  },
  async created() {
    const machSvc = new TextileMachineService();
    const infoSvc = new MachineInformationService();
    try {
      const [mr, ir] = await Promise.all([machSvc.getAll(), infoSvc.getAll()]);
      this.machines = mr.data.map(m => new TextileMachine(m));
      this.machinesInfo = ir.data;
    } catch (e) { console.error(e); }
    this.loading = false;
  },
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ $t('option.monitoring') }}</h1>
        <p class="page-subtitle">{{ machines.length }} máquinas registradas</p>
      </div>
      <button class="btn-primary" @click="openCreate">
        <i class="pi pi-plus"></i> Nueva máquina
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="empty-state dt-card">
      <i class="pi pi-spin pi-spinner"></i><p>Cargando máquinas…</p>
    </div>

    <!-- Machines grid -->
    <div v-else-if="machines.length === 0" class="empty-state dt-card">
      <i class="pi pi-desktop"></i>
      <p>Sin máquinas registradas. Crea la primera.</p>
      <button class="btn-primary" @click="openCreate"><i class="pi pi-plus"></i> Nueva máquina</button>
    </div>

    <div v-else class="machines-grid">
      <div v-for="m in machineWithInfo" :key="m.id" class="machine-card">
        <div class="mc-header">
          <div class="mc-icon-wrap">
            <i class="pi pi-cog mc-icon"></i>
          </div>
          <div class="mc-title-block">
            <h3 class="mc-name">{{ m.name }}</h3>
            <span class="mc-serial">{{ m.serialNumber || m.numberMachine }}</span>
          </div>
          <span :class="['status-badge', statusClass(m.status)]">{{ m.status }}</span>
        </div>

        <div class="mc-meta">
          <div class="mc-meta-item"><i class="pi pi-map-marker"></i> Piso {{ m.floor }}</div>
          <div class="mc-meta-item"><i class="pi pi-th-large"></i> {{ m.zone }}</div>
          <div class="mc-meta-item"><i class="pi pi-tag"></i> {{ m.assetType }}</div>
          <div class="mc-meta-item"><i class="pi pi-calendar"></i> {{ m.dateInstallation }}</div>
        </div>

        <div class="mc-sensors" v-if="m.info">
          <div class="sensor">
            <span class="sensor-label">Temp.</span>
            <span class="sensor-value" :class="{ 'sev-critical': m.info.temperature > 75 }">{{ m.info.temperature }}°C</span>
          </div>
          <div class="sensor">
            <span class="sensor-label">Vel.</span>
            <span class="sensor-value">{{ m.info.speed }} rpm</span>
          </div>
          <div class="sensor">
            <span class="sensor-label">Vibr.</span>
            <span class="sensor-value" :class="{ 'sev-warning': m.info.vibration > 0.5 }">{{ m.info.vibration }} Hz</span>
          </div>
          <div class="sensor">
            <span class="sensor-label">Energía</span>
            <span class="sensor-value">{{ m.info.energy }} kWh</span>
          </div>
        </div>

        <div class="mc-actions">
          <button class="btn-secondary mc-btn" @click="goToConfig(m)">
            <i class="pi pi-sliders-h"></i> Configurar
          </button>
          <button class="btn-danger mc-btn" @click="deleteMachine(m)">
            <i class="pi pi-trash"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Create form overlay -->
    <div class="form-overlay" v-if="showCreateForm" @click.self="showCreateForm = false">
      <div class="form-panel">
        <div class="form-panel-header">
          <h2 class="form-panel-title">Nueva máquina textil</h2>
          <button class="close-btn" @click="showCreateForm = false"><i class="pi pi-times"></i></button>
        </div>

        <div class="form-grid cols-2">
          <div class="form-field">
            <label class="form-label">Nombre *</label>
            <input class="form-input" v-model="form.name" placeholder="Tejedora Alfa" :class="{ error: formErrors.name }"/>
            <span class="field-error" v-if="formErrors.name">{{ formErrors.name }}</span>
          </div>
          <div class="form-field">
            <label class="form-label">Número de máquina *</label>
            <input class="form-input" v-model="form.numberMachine" placeholder="WM-1001" :class="{ error: formErrors.numberMachine }"/>
            <span class="field-error" v-if="formErrors.numberMachine">{{ formErrors.numberMachine }}</span>
          </div>
          <div class="form-field">
            <label class="form-label">Piso *</label>
            <input class="form-input" v-model="form.floor" placeholder="1" :class="{ error: formErrors.floor }"/>
            <span class="field-error" v-if="formErrors.floor">{{ formErrors.floor }}</span>
          </div>
          <div class="form-field">
            <label class="form-label">Zona *</label>
            <input class="form-input" v-model="form.zone" placeholder="Ala Norte" :class="{ error: formErrors.zone }"/>
            <span class="field-error" v-if="formErrors.zone">{{ formErrors.zone }}</span>
          </div>
          <div class="form-field">
            <label class="form-label">Tipo de activo *</label>
            <select class="form-select" v-model="form.type">
              <option v-for="t in typeOptions" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">Estado inicial</label>
            <select class="form-select" v-model="form.status">
              <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button class="btn-secondary" @click="showCreateForm = false">Cancelar</button>
          <button class="btn-primary" @click="submitCreate" :disabled="saving">
            <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-check'"></i>
            {{ saving ? 'Guardando…' : 'Registrar máquina' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.machines-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.machine-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.machine-card:hover { border-color: var(--color-accent); box-shadow: var(--shadow-accent); }

.mc-header { display: flex; align-items: flex-start; gap: 12px; }
.mc-icon-wrap {
  width: 40px; height: 40px;
  background: var(--color-accent-dim);
  border-radius: var(--radius-md);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.mc-icon { color: var(--color-accent); font-size: 1.1rem; }
.mc-title-block { flex: 1; min-width: 0; }
.mc-name { font-family: var(--font-display); font-size: 0.95rem; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mc-serial { font-size: 0.72rem; color: var(--text-muted); font-family: var(--font-display); }

.mc-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.mc-meta-item { display: flex; align-items: center; gap: 6px; font-size: 0.78rem; color: var(--text-secondary); }
.mc-meta-item .pi { color: var(--color-accent); font-size: 0.75rem; width: 14px; }

.mc-sensors {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  padding: 12px;
  background: var(--color-surface-2);
  border-radius: var(--radius-md);
}
.sensor { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.sensor-label { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); }
.sensor-value { font-size: 0.8rem; font-weight: 600; color: var(--text-primary); font-family: var(--font-display); }

.mc-actions { display: flex; gap: 8px; margin-top: auto; }
.mc-btn { flex: 1; justify-content: center; padding: 8px 12px; font-size: 0.8rem; }

/* Form overlay */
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
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: var(--shadow-lg);
}
.form-panel-header { display: flex; align-items: center; justify-content: space-between; }
.form-panel-title { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
.close-btn { background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: 5px; font-size: 1rem; border-radius: var(--radius-sm); }
.close-btn:hover { color: var(--text-primary); background: var(--color-surface-2); }
.form-actions { display: flex; gap: 10px; justify-content: flex-end; padding-top: 8px; border-top: 1px solid var(--color-border); }
.form-input.error, .form-select.error { border-color: var(--color-critical); }
.field-error { font-size: 0.72rem; color: var(--color-critical); }
</style>
