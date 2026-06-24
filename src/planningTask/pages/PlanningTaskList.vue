<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import PlanningTaskService from '../services/PlanningTask.service.js';

const router = useRouter();
const tasks = ref([]);
const loading = ref(false);
const filterStatus = ref('all');
const searchQuery = ref('');

const statusOptions = [
  { label: 'Todas', value: 'all' },
  { label: 'Pendientes', value: 'pending' },
  { label: 'En progreso', value: 'in_progress' },
  { label: 'Completadas', value: 'completed' },
];

const priorityConfig = {
  critical: { label: 'Crítica', class: 'sev-critical' },
  high:     { label: 'Alta',    class: 'sev-warning' },
  medium:   { label: 'Media',   class: 'sev-info' },
  low:      { label: 'Baja',    class: 'sev-success' },
};

const statusConfig = {
  pending:     { label: 'Pendiente',   icon: 'pi-clock',        class: 'status-badge maintenance' },
  in_progress: { label: 'En progreso', icon: 'pi-spin pi-spinner', class: 'status-badge operational' },
  completed:   { label: 'Completada',  icon: 'pi-check-circle', class: 'status-badge offline' },
};

const filteredTasks = computed(() => {
  let list = tasks.value;
  if (filterStatus.value !== 'all') list = list.filter(t => t.status === filterStatus.value);
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase();
    list = list.filter(t =>
      t.description?.toLowerCase().includes(q) ||
      t.machine_name?.toLowerCase().includes(q)
    );
  }
  return list;
});

const pendingCount = computed(() => tasks.value.filter(t => t.status === 'pending').length);
const criticalCount = computed(() => tasks.value.filter(t => t.priority === 'critical').length);

async function loadTasks() {
  loading.value = true;
  try {
    tasks.value = await PlanningTaskService.getAll();
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

async function deleteTask(id) {
  if (!confirm('¿Eliminar esta tarea?')) return;
  try {
    await PlanningTaskService.remove(id);
    tasks.value = tasks.value.filter(t => t.id !== id);
  } catch (e) { console.error(e); }
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
}

onMounted(loadTasks);
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">
          <i class="pi pi-list-check"></i>
          Tareas de Planificación
        </h1>
        <p class="page-subtitle">Gestión de tareas de mantenimiento programadas</p>
      </div>
      <button class="btn-primary" @click="router.push({ name: 'createPlanningTask' })">
        <i class="pi pi-plus"></i> Nueva tarea
      </button>
    </div>

    <!-- KPI Bar -->
    <div class="kpi-bar">
      <div class="kpi-item">
        <span class="kpi-value">{{ tasks.length }}</span>
        <span class="kpi-label">Total tareas</span>
      </div>
      <div class="kpi-item warn">
        <span class="kpi-value">{{ pendingCount }}</span>
        <span class="kpi-label">Pendientes</span>
      </div>
      <div class="kpi-item danger">
        <span class="kpi-value">{{ criticalCount }}</span>
        <span class="kpi-label">Críticas</span>
      </div>
    </div>

    <!-- Filters -->
    <div class="task-filters">
      <div class="search-box">
        <i class="pi pi-search"></i>
        <input v-model="searchQuery" type="text" placeholder="Buscar tarea o máquina…" class="form-input search-input"/>
      </div>
      <div class="filter-tabs">
        <button
          v-for="opt in statusOptions"
          :key="opt.value"
          class="filter-tab"
          :class="{ active: filterStatus === opt.value }"
          @click="filterStatus = opt.value"
        >{{ opt.label }}</button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="empty-state">
      <i class="pi pi-spin pi-spinner empty-icon"></i>
      <p>Cargando tareas…</p>
    </div>

    <!-- Empty -->
    <div v-else-if="filteredTasks.length === 0" class="empty-state">
      <i class="pi pi-inbox empty-icon"></i>
      <p>No hay tareas con los filtros actuales.</p>
    </div>

    <!-- Task List -->
    <div v-else class="task-list">
      <div v-for="task in filteredTasks" :key="task.id" class="task-card dt-card">
        <div class="task-header">
          <div class="task-machine">
            <i class="pi pi-cog"></i>
            {{ task.machine_name || 'Sin máquina' }}
          </div>
          <div class="task-badges">
            <span :class="priorityConfig[task.priority]?.class || 'sev-info'" class="severity-badge">
              {{ priorityConfig[task.priority]?.label || task.priority }}
            </span>
            <span :class="statusConfig[task.status]?.class || 'status-badge'">
              <i :class="'pi ' + (statusConfig[task.status]?.icon || 'pi-circle')"></i>
              {{ statusConfig[task.status]?.label || task.status }}
            </span>
          </div>
        </div>
        <p class="task-desc">{{ task.description || '(Sin descripción)' }}</p>
        <div class="task-footer">
          <span class="task-due">
            <i class="pi pi-calendar"></i>
            Vence: {{ formatDate(task.due_date) }}
          </span>
          <div class="task-actions">
            <button class="btn-secondary btn-sm" @click="router.push({ name: 'createPlanningTask', query: { edit: task.id } })">
              <i class="pi pi-pencil"></i>
            </button>
            <button class="btn-danger btn-sm" @click="deleteTask(task.id)">
              <i class="pi pi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 10px; }
.page-title .pi { color: var(--color-accent); }
.page-subtitle { font-size: 0.83rem; color: var(--text-muted); margin-top: 2px; }

.kpi-bar { display: flex; gap: 16px; flex-wrap: wrap; }
.kpi-item { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 16px 24px; flex: 1; min-width: 100px; display: flex; flex-direction: column; gap: 4px; }
.kpi-item.warn { border-color: rgba(251,191,36,0.3); }
.kpi-item.danger { border-color: rgba(239,68,68,0.3); }
.kpi-value { font-family: var(--font-display); font-size: 1.8rem; font-weight: 700; color: var(--color-accent); }
.kpi-item.warn .kpi-value { color: #fbbf24; }
.kpi-item.danger .kpi-value { color: #ef4444; }
.kpi-label { font-size: 0.78rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }

.task-filters { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.search-box { position: relative; flex: 1; min-width: 200px; }
.search-box .pi { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 0.85rem; }
.search-input { padding-left: 34px !important; }
.filter-tabs { display: flex; gap: 6px; }
.filter-tab { background: var(--color-surface-alt); border: 1px solid var(--color-border); color: var(--text-secondary); border-radius: var(--radius-md); padding: 7px 14px; font-size: 0.82rem; cursor: pointer; transition: all 0.18s; }
.filter-tab.active { background: var(--color-accent); border-color: var(--color-accent); color: #000; font-weight: 600; }

.task-list { display: flex; flex-direction: column; gap: 10px; }
.task-card { display: flex; flex-direction: column; gap: 10px; padding: 16px 20px; }
.task-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.task-machine { display: flex; align-items: center; gap: 7px; font-size: 0.88rem; font-weight: 600; color: var(--color-accent); }
.task-badges { display: flex; align-items: center; gap: 8px; }
.severity-badge { padding: 3px 10px; border-radius: 100px; font-size: 0.75rem; font-weight: 600; }
.sev-critical { background: rgba(239,68,68,0.15); color: #f87171; border: 1px solid rgba(239,68,68,0.3); }
.sev-warning  { background: rgba(251,191,36,0.12); color: #fbbf24; border: 1px solid rgba(251,191,36,0.3); }
.sev-info     { background: rgba(96,165,250,0.12); color: #60a5fa; border: 1px solid rgba(96,165,250,0.3); }
.sev-success  { background: rgba(52,211,153,0.12); color: #34d399; border: 1px solid rgba(52,211,153,0.3); }
.task-desc { font-size: 0.88rem; color: var(--text-secondary); line-height: 1.5; }
.task-footer { display: flex; align-items: center; justify-content: space-between; }
.task-due { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; color: var(--text-muted); }
.task-actions { display: flex; gap: 8px; }
.btn-sm { padding: 6px 10px; font-size: 0.78rem; }
</style>
