<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import httpInstance from '../../shared/services/http.instance.js';

const router = useRouter();
const saving = ref(false);
const machines = ref([]);
const successMsg = ref('');
const errorMsg = ref('');

const form = ref({
  machine_id: '',
  asset_type: '',
  failure_rate: 0,
  amount_failure: 0,
  time_spent: 0,
  day_progress: 0,
  production_status: 'maintenance',
  user_id: '',
});

const statusOptions = [
  { label: 'Operativa',       value: 'operational' },
  { label: 'En mantenimiento', value: 'maintenance' },
  { label: 'Crítica',         value: 'critical' },
  { label: 'Offline',         value: 'offline' },
];

async function loadMachines() {
  const BASE = import.meta.env.VITE_API_BASE_URL;
  const EP   = import.meta.env.VITE_TEXTILE_MACHINES_ENDPOINT_PATH;
  const res  = await httpInstance.get(`${BASE}${EP}`);
  machines.value = res.data;
}

function onMachineChange() {
  const m = machines.value.find(x => x.id === form.value.machine_id);
  if (m) form.value.asset_type = m.asset_type || m.assetType || '';
}

async function handleSubmit() {
  successMsg.value = '';
  errorMsg.value = '';
  if (!form.value.machine_id) { errorMsg.value = 'Selecciona una máquina.'; return; }
  saving.value = true;
  try {
    const BASE = import.meta.env.VITE_API_BASE_URL;
    const EP   = import.meta.env.VITE_MACHINE_INFO_ENDPOINT_PATH;
    await httpInstance.post(`${BASE}${EP}`, { ...form.value, id: `mi-${Date.now()}` });
    successMsg.value = 'Registro de mantenimiento creado.';
    setTimeout(() => router.push({ name: 'maintenanceList' }), 1200);
  } catch (err) {
    errorMsg.value = 'Error al guardar. Intenta de nuevo.';
  } finally {
    saving.value = false;
  }
}

onMounted(loadMachines);
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title"><i class="pi pi-plus-circle"></i> Nuevo mantenimiento</h1>
        <p class="page-subtitle">Registra un evento de mantenimiento para una máquina</p>
      </div>
      <button class="btn-secondary" @click="router.push({ name: 'maintenanceList' })">
        <i class="pi pi-arrow-left"></i> Volver
      </button>
    </div>

    <div class="form-card dt-card">
      <div v-if="successMsg" class="form-alert success"><i class="pi pi-check-circle"></i> {{ successMsg }}</div>
      <div v-if="errorMsg" class="form-alert error"><i class="pi pi-exclamation-triangle"></i> {{ errorMsg }}</div>

      <div class="form-grid">
        <div class="form-field full">
          <label class="form-label">Máquina *</label>
          <select class="form-select" v-model="form.machine_id" @change="onMachineChange">
            <option value="" disabled>Selecciona una máquina</option>
            <option v-for="m in machines" :key="m.id" :value="m.id">
              {{ m.name || m.number_machine }} — {{ m.asset_type || m.assetType }}
            </option>
          </select>
        </div>
        <div class="form-field">
          <label class="form-label">Tipo de activo</label>
          <input class="form-input" v-model="form.asset_type" placeholder="Tintora, Tejedora…"/>
        </div>
        <div class="form-field">
          <label class="form-label">Estado producción</label>
          <select class="form-select" v-model="form.production_status">
            <option v-for="s in statusOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
          </select>
        </div>
        <div class="form-field">
          <label class="form-label">Tasa de falla (%)</label>
          <input class="form-input" type="number" v-model.number="form.failure_rate" min="0" max="100"/>
        </div>
        <div class="form-field">
          <label class="form-label">Cantidad de fallas</label>
          <input class="form-input" type="number" v-model.number="form.amount_failure" min="0"/>
        </div>
        <div class="form-field">
          <label class="form-label">Tiempo invertido (horas)</label>
          <input class="form-input" type="number" v-model.number="form.time_spent" min="0"/>
        </div>
        <div class="form-field">
          <label class="form-label">Progreso del día (%)</label>
          <input class="form-input" type="number" v-model.number="form.day_progress" min="0" max="100"/>
        </div>
        <div class="form-field">
          <label class="form-label">ID técnico responsable</label>
          <input class="form-input" v-model="form.user_id" placeholder="user-001"/>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-secondary" @click="router.push({ name: 'maintenanceList' })" :disabled="saving">Cancelar</button>
        <button class="btn-primary" @click="handleSubmit" :disabled="saving">
          <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-save'"></i>
          {{ saving ? 'Guardando…' : 'Registrar mantenimiento' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 10px; }
.page-title .pi { color: var(--color-accent); }
.page-subtitle { font-size: 0.83rem; color: var(--text-muted); margin-top: 2px; }
.form-card { padding: 28px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-field.full { grid-column: 1 / -1; }
.form-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--color-border); }
.form-alert { padding: 11px 16px; border-radius: var(--radius-md); font-size: 0.84rem; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.form-alert.success { background: rgba(52,211,153,0.12); border: 1px solid rgba(52,211,153,0.3); color: #34d399; }
.form-alert.error   { background: rgba(239,68,68,0.12);  border: 1px solid rgba(239,68,68,0.3);  color: #f87171; }
@media (max-width: 600px) { .form-grid { grid-template-columns: 1fr; } }
</style>
