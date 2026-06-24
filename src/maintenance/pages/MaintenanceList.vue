<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import httpInstance from '../../shared/services/http.instance.js';

const router = useRouter();
const maintenances = ref([]);
const loading = ref(false);

const statusConfig = {
  operational: { label: 'Operativa',   class: 'status-badge operational' },
  critical:    { label: 'Crítica',     class: 'status-badge critical'    },
  maintenance: { label: 'Mantenimiento', class: 'status-badge maintenance' },
  offline:     { label: 'Offline',     class: 'status-badge offline'     },
};

async function load() {
  loading.value = true;
  try {
    const BASE = import.meta.env.VITE_API_BASE_URL;
    const EP   = import.meta.env.VITE_MACHINE_INFO_ENDPOINT_PATH;
    const res  = await httpInstance.get(`${BASE}${EP}`);
    maintenances.value = res.data;
  } finally {
    loading.value = false;
  }
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
}

onMounted(load);
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title"><i class="pi pi-wrench"></i> Mantenimientos</h1>
        <p class="page-subtitle">Historial y estado de mantenimiento de equipos</p>
      </div>
      <button class="btn-primary" @click="router.push({ name: 'createMaintenance' })">
        <i class="pi pi-plus"></i> Nuevo mantenimiento
      </button>
    </div>

    <div v-if="loading" class="empty-state">
      <i class="pi pi-spin pi-spinner empty-icon"></i>
      <p>Cargando mantenimientos…</p>
    </div>

    <div v-else-if="maintenances.length === 0" class="empty-state">
      <i class="pi pi-inbox empty-icon"></i>
      <p>Sin registros de mantenimiento.</p>
    </div>

    <div v-else class="maint-grid">
      <div v-for="item in maintenances" :key="item.id" class="maint-card dt-card">
        <div class="maint-header">
          <div class="maint-name">
            <i class="pi pi-cog"></i>
            {{ item.asset_type || item.assetType || 'Equipo' }}
          </div>
          <span :class="statusConfig[item.production_status]?.class || 'status-badge maintenance'">
            {{ statusConfig[item.production_status]?.label || item.production_status || '—' }}
          </span>
        </div>
        <div class="maint-metrics">
          <div class="metric">
            <span class="m-val">{{ item.failure_rate ?? item.failureRate ?? '—' }}%</span>
            <span class="m-lbl">Tasa de falla</span>
          </div>
          <div class="metric">
            <span class="m-val">{{ item.amount_failure ?? item.amountFailure ?? 0 }}</span>
            <span class="m-lbl">Fallas totales</span>
          </div>
          <div class="metric">
            <span class="m-val">{{ item.time_spent ?? item.timeSpent ?? '—' }}h</span>
            <span class="m-lbl">Tiempo invertido</span>
          </div>
        </div>
        <div class="maint-footer">
          <span class="m-date"><i class="pi pi-calendar"></i> {{ formatDate(item.installation_date || item.date_installation) }}</span>
          <button class="btn-secondary btn-sm" @click="router.push({ name: 'Maintenance' })">
            <i class="pi pi-eye"></i> Detalles
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-title { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 10px; }
.page-title .pi { color: var(--color-accent); }
.page-subtitle { font-size: 0.83rem; color: var(--text-muted); margin-top: 2px; }
.maint-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.maint-card { padding: 18px 20px; display: flex; flex-direction: column; gap: 14px; }
.maint-header { display: flex; align-items: center; justify-content: space-between; }
.maint-name { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--color-accent); font-size: 0.9rem; }
.maint-metrics { display: flex; gap: 16px; }
.metric { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.m-val { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; color: var(--text-primary); }
.m-lbl { font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
.maint-footer { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--color-border); padding-top: 10px; }
.m-date { display: flex; align-items: center; gap: 6px; font-size: 0.79rem; color: var(--text-muted); }
.btn-sm { padding: 6px 12px; font-size: 0.78rem; }
</style>
