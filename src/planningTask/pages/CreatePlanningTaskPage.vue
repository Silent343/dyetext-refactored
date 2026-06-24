<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import PlanningTaskService from '../services/PlanningTask.service.js';
import httpInstance from '../../shared/services/http.instance.js';

const router = useRouter();
const route = useRoute();
const loading = ref(false);
const saving = ref(false);
const machines = ref([]);
const successMsg = ref('');
const errorMsg = ref('');

const editId = route.query.edit || null;
const isEdit = !!editId;

const form = ref({
  machine_id: '',
  machine_name: '',
  description: '',
  status: 'pending',
  priority: 'medium',
  assigned_to: '',
  due_date: '',
});

const statusOptions = [
  { label: 'Pendiente',   value: 'pending' },
  { label: 'En progreso', value: 'in_progress' },
  { label: 'Completada',  value: 'completed' },
];
const priorityOptions = [
  { label: 'Crítica', value: 'critical' },
  { label: 'Alta',    value: 'high' },
  { label: 'Media',   value: 'medium' },
  { label: 'Baja',    value: 'low' },
];

async function loadMachines() {
  const BASE = import.meta.env.VITE_API_BASE_URL;
  const EP   = import.meta.env.VITE_TEXTILE_MACHINES_ENDPOINT_PATH;
  const res  = await httpInstance.get(`${BASE}${EP}`);
  machines.value = res.data;
}

function onMachineChange() {
  const m = machines.value.find(x => x.id === form.value.machine_id);
  form.value.machine_name = m ? (m.name || m.number_machine || '') : '';
}

async function loadTask() {
  if (!editId) return;
  loading.value = true;
  try {
    const t = await PlanningTaskService.getById(editId);
    form.value = {
      machine_id:   t.machine_id   || '',
      machine_name: t.machine_name || '',
      description:  t.description  || '',
      status:       t.status       || 'pending',
      priority:     t.priority     || 'medium',
      assigned_to:  t.assigned_to  || '',
      due_date:     t.due_date     || '',
    };
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  successMsg.value = '';
  errorMsg.value = '';
  if (!form.value.machine_id || !form.value.description) {
    errorMsg.value = 'Selecciona una máquina y escribe una descripción.';
    return;
  }
  saving.value = true;
  try {
    if (isEdit) {
      await PlanningTaskService.update(editId, form.value);
      successMsg.value = 'Tarea actualizada con éxito.';
    } else {
      await PlanningTaskService.create(form.value);
      successMsg.value = 'Tarea creada con éxito.';
      form.value = { machine_id: '', machine_name: '', description: '', status: 'pending', priority: 'medium', assigned_to: '', due_date: '' };
    }
    setTimeout(() => router.push({ name: 'planningTasks' }), 1200);
  } catch (err) {
    errorMsg.value = 'Error al guardar la tarea. Intenta de nuevo.';
    console.error(err);
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  await loadMachines();
  await loadTask();
});
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">
          <i class="pi pi-plus-circle"></i>
          {{ isEdit ? 'Editar tarea' : 'Nueva tarea' }}
        </h1>
        <p class="page-subtitle">Planificación de mantenimiento de máquinas</p>
      </div>
      <button class="btn-secondary" @click="router.push({ name: 'planningTasks' })">
        <i class="pi pi-arrow-left"></i> Volver
      </button>
    </div>

    <div v-if="loading" class="empty-state">
      <i class="pi pi-spin pi-spinner empty-icon"></i>
      <p>Cargando tarea…</p>
    </div>

    <div v-else class="form-card dt-card">
      <div v-if="successMsg" class="form-alert success">
        <i class="pi pi-check-circle"></i> {{ successMsg }}
      </div>
      <div v-if="errorMsg" class="form-alert error">
        <i class="pi pi-exclamation-triangle"></i> {{ errorMsg }}
      </div>

      <div class="form-grid">
        <!-- Máquina -->
        <div class="form-field full">
          <label class="form-label">Máquina asignada *</label>
          <select class="form-select" v-model="form.machine_id" @change="onMachineChange" required>
            <option value="" disabled>Selecciona una máquina</option>
            <option v-for="m in machines" :key="m.id" :value="m.id">
              {{ m.name || m.number_machine }} — {{ m.asset_type || m.assetType }}
            </option>
          </select>
        </div>

        <!-- Descripción -->
        <div class="form-field full">
          <label class="form-label">Descripción de la tarea *</label>
          <textarea class="form-input form-textarea" v-model="form.description" rows="3" placeholder="Describe detalladamente la tarea de mantenimiento…"></textarea>
        </div>

        <!-- Prioridad -->
        <div class="form-field">
          <label class="form-label">Prioridad</label>
          <select class="form-select" v-model="form.priority">
            <option v-for="p in priorityOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
          </select>
        </div>

        <!-- Estado -->
        <div class="form-field">
          <label class="form-label">Estado</label>
          <select class="form-select" v-model="form.status">
            <option v-for="s in statusOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
          </select>
        </div>

        <!-- Fecha límite -->
        <div class="form-field">
          <label class="form-label">Fecha límite</label>
          <input class="form-input" type="date" v-model="form.due_date"/>
        </div>

        <!-- Asignado a (ID) -->
        <div class="form-field">
          <label class="form-label">Asignado a (ID usuario)</label>
          <input class="form-input" type="text" v-model="form.assigned_to" placeholder="user-001"/>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-secondary" @click="router.push({ name: 'planningTasks' })" :disabled="saving">
          Cancelar
        </button>
        <button class="btn-primary" @click="handleSubmit" :disabled="saving">
          <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-save'"></i>
          {{ saving ? 'Guardando…' : (isEdit ? 'Actualizar' : 'Crear tarea') }}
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
.form-textarea { resize: vertical; min-height: 80px; }
.form-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--color-border); }
.form-alert { padding: 11px 16px; border-radius: var(--radius-md); font-size: 0.84rem; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.form-alert.success { background: rgba(52,211,153,0.12); border: 1px solid rgba(52,211,153,0.3); color: #34d399; }
.form-alert.error   { background: rgba(239,68,68,0.12);  border: 1px solid rgba(239,68,68,0.3);  color: #f87171; }

@media (max-width: 600px) { .form-grid { grid-template-columns: 1fr; } }
</style>
