<script>
import { Bar, Line } from 'vue-chartjs';
import { Chart, registerables } from 'chart.js';
import { TextileMachineService } from '../../monitoring/services/textilMachine.service.js';
import { TextileMachine } from '../../monitoring/model/textileMachine.entity.js';
import { MachineInformationService } from '../../maintenance/service/machine-information.service.js';
import { MachineInformation } from '../../maintenance/model/machine-information.entity.js';
import { NotificationService } from '../../alertSystem/services/notification.service.js';

Chart.register(...registerables);
Chart.defaults.color = '#94a3b8';
Chart.defaults.borderColor = '#2a3148';

export default {
  name: 'data-analytics-charts',
  components: { Bar, Line },
  data() {
    return {
      loading: true,
      machinesInfo: [],
      machines: [],
      notifications: [],
      chartOptions: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1e2433', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: '#2a3148', borderWidth: 1 } },
        scales: {
          x: { grid: { color: '#2a3148' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
          y: { grid: { color: '#2a3148' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        },
      },
    };
  },
  computed: {
    failureRateData() {
      return {
        labels: this.machines.map(m => m.name),
        datasets: [{ label: 'Tasa de fallo (%)', backgroundColor: this.machines.map(m => {
          const info = this.machinesInfo.find(i => i.id === m.machineInformationId);
          const rate = info?.failureRate || 0;
          if (rate > 3) return 'rgba(255, 77, 109, 0.8)';
          if (rate > 1.5) return 'rgba(255, 179, 71, 0.8)';
          return 'rgba(0, 201, 167, 0.8)';
        }), borderRadius: 6, data: this.machines.map(m => {
          const info = this.machinesInfo.find(i => i.id === m.machineInformationId);
          return info?.failureRate || 0;
        }) }],
      };
    },
    tempData() {
      return {
        labels: this.machines.map(m => m.name),
        datasets: [{ label: 'Temperatura (°C)', backgroundColor: 'rgba(78, 168, 222, 0.7)', borderRadius: 6, data: this.machines.map(m => {
          const info = this.machinesInfo.find(i => i.id === m.machineInformationId);
          return info?.temperature || 0;
        }) }],
      };
    },
    statusDistribution() {
      const statuses = { Operational: 0, Critical: 0, 'Under Maintenance': 0, Offline: 0 };
      this.machines.forEach(m => { if (statuses[m.status] !== undefined) statuses[m.status]++; });
      return {
        labels: Object.keys(statuses),
        datasets: [{ data: Object.values(statuses), backgroundColor: ['rgba(0,224,150,0.8)', 'rgba(255,77,109,0.8)', 'rgba(255,179,71,0.8)', 'rgba(107,114,128,0.8)'], borderRadius: 6 }],
      };
    },
    energyData() {
      return {
        labels: this.machines.map(m => m.name),
        datasets: [{ label: 'Energía (kWh)', data: this.machines.map(m => {
          const info = this.machinesInfo.find(i => i.id === m.machineInformationId);
          return info?.energy || 0;
        }), borderColor: 'rgba(0,201,167,1)', backgroundColor: 'rgba(0,201,167,0.1)', fill: true, tension: 0.4, pointBackgroundColor: '#00c9a7', pointRadius: 5 }],
      };
    },
    summaryStats() {
      const temps = this.machinesInfo.map(i => i.temperature).filter(Boolean);
      const avgTemp = temps.length ? (temps.reduce((a,b) => a+b, 0) / temps.length).toFixed(1) : '—';
      const totalFailures = this.machinesInfo.reduce((s, i) => s + (i.amountFailure || 0), 0);
      const criticals = this.machines.filter(m => m.status === 'Critical').length;
      const notifCount = this.notifications.filter(n => !n.mark_as_read && !n.markAsRead).length;
      return { avgTemp, totalFailures, criticals, notifCount };
    },
  },
  async created() {
    try {
      const [mr, ir, nr] = await Promise.all([
        new TextileMachineService().getAll(),
        new MachineInformationService().getAll(),
        new NotificationService().getAll(),
      ]);
      this.machines = mr.data.map(m => new TextileMachine(m));
      this.machinesInfo = ir.data.map(i => new MachineInformation(i));
      this.notifications = nr.data;
    } catch (e) { console.error(e); }
    this.loading = false;
  },
};
</script>

<template>
  <div>
    <div v-if="loading" class="empty-state dt-card"><i class="pi pi-spin pi-spinner"></i><p>Calculando métricas…</p></div>

    <template v-else>
      <!-- KPI summary -->
      <div class="analytics-kpi">
        <div class="metric-card warning">
          <div class="metric-label">Temp. promedio</div>
          <div class="metric-value">{{ summaryStats.avgTemp }}°C</div>
          <div class="metric-sub">de todas las máquinas</div>
        </div>
        <div class="metric-card critical">
          <div class="metric-label">Fallos totales</div>
          <div class="metric-value">{{ summaryStats.totalFailures }}</div>
          <div class="metric-sub">acumulados</div>
        </div>
        <div class="metric-card critical">
          <div class="metric-label">Máquinas críticas</div>
          <div class="metric-value">{{ summaryStats.criticals }}</div>
          <div class="metric-sub">estado crítico</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Alertas sin leer</div>
          <div class="metric-value">{{ summaryStats.notifCount }}</div>
          <div class="metric-sub">pendientes de revisión</div>
        </div>
      </div>

      <!-- Charts grid -->
      <div class="charts-grid">
        <div class="chart-card dt-card">
          <div class="chart-header">
            <h3 class="chart-title">Tasa de Fallo por Máquina</h3>
            <span class="chart-sub">% de fallos detectados</span>
          </div>
          <div class="chart-body">
            <Bar :data="failureRateData" :options="chartOptions" />
          </div>
        </div>

        <div class="chart-card dt-card">
          <div class="chart-header">
            <h3 class="chart-title">Temperatura por Máquina</h3>
            <span class="chart-sub">°C registrados</span>
          </div>
          <div class="chart-body">
            <Bar :data="tempData" :options="chartOptions" />
          </div>
        </div>

        <div class="chart-card dt-card">
          <div class="chart-header">
            <h3 class="chart-title">Distribución de Estado</h3>
            <span class="chart-sub">estado operativo actual</span>
          </div>
          <div class="chart-body">
            <Bar :data="statusDistribution" :options="{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } }" />
          </div>
        </div>

        <div class="chart-card dt-card">
          <div class="chart-header">
            <h3 class="chart-title">Consumo Energético</h3>
            <span class="chart-sub">kWh por máquina</span>
          </div>
          <div class="chart-body">
            <Line :data="energyData" :options="chartOptions" />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.analytics-kpi { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
@media (max-width: 900px) { .analytics-kpi { grid-template-columns: repeat(2, 1fr); } }

.charts-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
@media (max-width: 900px) { .charts-grid { grid-template-columns: 1fr; } }

.chart-card { padding: 20px; }
.chart-header { margin-bottom: 16px; }
.chart-title { font-family: var(--font-display); font-size: 0.95rem; font-weight: 600; color: var(--text-primary); margin-bottom: 3px; }
.chart-sub { font-size: 0.72rem; color: var(--text-muted); }
.chart-body { height: 220px; position: relative; }
</style>
