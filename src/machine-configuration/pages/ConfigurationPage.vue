<script>
import { TextileMachineService } from '../../monitoring/services/textilMachine.service.js';
import { MachineInformationService } from '../../maintenance/service/machine-information.service.js';
import { TextileMachine } from '../../monitoring/model/textileMachine.entity.js';
import { MachineInformation } from '../../maintenance/model/machine-information.entity.js';

const PROTOCOLS = ['HTTP', 'MQTT', 'Modbus', 'OPC-UA', 'WebSocket'];
const FREQ_OPTIONS = [5, 10, 15, 30, 60];

export default {
  name: 'ConfigurationPage',
  props: { id: { type: String, required: true } },
  data() {
    return {
      machine: null,
      machineInfo: null,
      loading: true,
      protocol: 'HTTP',
      updateFrequency: 30,
      connectionResult: null,
      testing: false,
      saving: false,
      protocols: PROTOCOLS,
      freqOptions: FREQ_OPTIONS,
    };
  },
  computed: {
    statusClass() {
      const s = this.machine?.status;
      return { Operational: 'operational', Critical: 'critical', 'Under Maintenance': 'maintenance', Offline: 'offline' }[s] || 'offline';
    },
  },
  methods: {
    async testConnection() {
      this.testing = true;
      this.connectionResult = null;
      await new Promise(r => setTimeout(r, 1200));
      const success = Math.random() > 0.2;
      this.connectionResult = success
        ? { ok: true, msg: 'Conexión establecida correctamente.', latency: Math.floor(Math.random() * 80 + 20) }
        : { ok: false, msg: 'No se pudo establecer conexión. Verifica el protocolo y la dirección IP.' };
      this.testing = false;
    },
    async saveConfig() {
      this.saving = true;
      await new Promise(r => setTimeout(r, 800));
      this.$toast.add({ severity: 'success', summary: 'Configuración guardada', detail: `${this.machine.name} — Protocolo ${this.protocol}, cada ${this.updateFrequency}s.`, life: 3000 });
      this.saving = false;
    },
    goBack() { this.$router.push({ name: 'Monitoring' }); },
  },
  async created() {
    const machSvc = new TextileMachineService();
    const infoSvc = new MachineInformationService();
    try {
      const mr = await machSvc.getById(this.id);
      this.machine = new TextileMachine(mr.data);
      if (this.machine.machineInformationId) {
        const ir = await infoSvc.getById(this.machine.machineInformationId);
        this.machineInfo = new MachineInformation(ir.data);
      }
    } catch (e) { console.error(e); }
    this.loading = false;
  },
};
</script>

<template>
  <div class="page-container config-page">
    <div class="page-header">
      <div style="display:flex;align-items:center;gap:12px">
        <button class="back-btn" @click="goBack"><i class="pi pi-arrow-left"></i></button>
        <div>
          <h1 class="page-title">{{ $t('machine-configuration.title') }}</h1>
          <p class="page-subtitle" v-if="machine">{{ machine.name }} · {{ machine.serialNumber }}</p>
        </div>
      </div>
    </div>

    <div v-if="loading" class="empty-state dt-card"><i class="pi pi-spin pi-spinner"></i><p>Cargando máquina…</p></div>

    <div v-else-if="!machine" class="empty-state dt-card">
      <i class="pi pi-exclamation-circle sev-critical"></i>
      <p>Máquina no encontrada (ID: {{ id }})</p>
      <button class="btn-secondary" @click="goBack">Volver</button>
    </div>

    <div v-else class="config-layout">
      <!-- Machine info card -->
      <div class="machine-info-card dt-card">
        <div class="mc-info-header">
          <div class="mc-icon-big"><i class="pi pi-cog"></i></div>
          <div>
            <h2 class="mc-name-big">{{ machine.name }}</h2>
            <span :class="['status-badge', statusClass]">{{ machine.status }}</span>
          </div>
        </div>
        <div class="mc-info-grid">
          <div class="mc-info-item"><span class="mc-info-label">Número</span><span class="mc-info-val">{{ machine.serialNumber }}</span></div>
          <div class="mc-info-item"><span class="mc-info-label">Tipo</span><span class="mc-info-val">{{ machine.assetType }}</span></div>
          <div class="mc-info-item"><span class="mc-info-label">Piso</span><span class="mc-info-val">{{ machine.floor }}</span></div>
          <div class="mc-info-item"><span class="mc-info-label">Zona</span><span class="mc-info-val">{{ machine.zone }}</span></div>
          <div class="mc-info-item"><span class="mc-info-label">Instalación</span><span class="mc-info-val">{{ machine.dateInstallation }}</span></div>
        </div>
        <template v-if="machineInfo">
          <hr class="divider" style="margin:14px 0"/>
          <h4 class="mc-info-label" style="margin-bottom:10px">Telemetría actual</h4>
          <div class="telemetry-row">
            <div class="tele-item"><span class="tele-label">Temp.</span><span class="tele-val" :class="{ 'sev-critical': machineInfo.temperature > 75 }">{{ machineInfo.temperature }}°C</span></div>
            <div class="tele-item"><span class="tele-label">Vel.</span><span class="tele-val">{{ machineInfo.speed }} rpm</span></div>
            <div class="tele-item"><span class="tele-label">Vibr.</span><span class="tele-val" :class="{ 'sev-warning': machineInfo.vibration > 0.5 }">{{ machineInfo.vibration }} Hz</span></div>
            <div class="tele-item"><span class="tele-label">Energía</span><span class="tele-val">{{ machineInfo.energy }} kWh</span></div>
          </div>
        </template>
      </div>

      <!-- Config form -->
      <div class="config-form-card dt-card">
        <h3 class="config-section-title"><i class="pi pi-sliders-h"></i> Configuración de conexión</h3>

        <div class="form-grid">
          <div class="form-field">
            <label class="form-label">{{ $t('machine-configuration.protocol') }}</label>
            <select class="form-select" v-model="protocol">
              <option v-for="p in protocols" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">{{ $t('machine-configuration.updateFrequency') }}</label>
            <select class="form-select" v-model="updateFrequency">
              <option v-for="f in freqOptions" :key="f" :value="f">Cada {{ f }}s</option>
            </select>
          </div>
        </div>

        <!-- Connection test result -->
        <div v-if="connectionResult" class="conn-result" :class="connectionResult.ok ? 'success' : 'fail'">
          <i :class="['pi', connectionResult.ok ? 'pi-check-circle' : 'pi-times-circle']"></i>
          <div>
            <p class="conn-msg">{{ connectionResult.msg }}</p>
            <p class="conn-latency" v-if="connectionResult.ok">Latencia: {{ connectionResult.latency }}ms</p>
          </div>
        </div>

        <div class="config-actions">
          <button class="btn-secondary" @click="testConnection" :disabled="testing">
            <i :class="testing ? 'pi pi-spin pi-spinner' : 'pi pi-wifi'"></i>
            {{ testing ? 'Probando…' : $t('machine-configuration.testConnection') }}
          </button>
          <button class="btn-primary" @click="saveConfig" :disabled="saving">
            <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-save'"></i>
            {{ saving ? 'Guardando…' : 'Guardar configuración' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.config-page { max-width: 900px; }
.back-btn { background: transparent; border: 1px solid var(--color-border); color: var(--text-secondary); cursor: pointer; padding: 7px 10px; border-radius: var(--radius-md); font-size: 0.9rem; transition: all 0.15s; }
.back-btn:hover { color: var(--text-primary); border-color: var(--color-accent); }

.config-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start; }
@media (max-width: 768px) { .config-layout { grid-template-columns: 1fr; } }

.machine-info-card { padding: 24px; }
.mc-info-header { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 20px; }
.mc-icon-big { width: 52px; height: 52px; background: var(--color-accent-dim); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: var(--color-accent); font-size: 1.4rem; flex-shrink: 0; }
.mc-name-big { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
.mc-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.mc-info-item { display: flex; flex-direction: column; gap: 3px; }
.mc-info-label { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); }
.mc-info-val { font-size: 0.85rem; color: var(--text-primary); font-weight: 500; }
.telemetry-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.tele-item { display: flex; flex-direction: column; align-items: center; gap: 3px; background: var(--color-surface-2); border-radius: var(--radius-md); padding: 10px 4px; }
.tele-label { font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); font-weight: 700; }
.tele-val { font-family: var(--font-display); font-size: 0.85rem; font-weight: 700; color: var(--text-primary); }

.config-form-card { padding: 24px; display: flex; flex-direction: column; gap: 20px; }
.config-section-title { font-family: var(--font-display); font-size: 0.9rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; gap: 7px; }
.config-section-title .pi { color: var(--color-accent); }

.conn-result { display: flex; align-items: flex-start; gap: 12px; padding: 14px; border-radius: var(--radius-md); }
.conn-result.success { background: var(--color-success-bg); border: 1px solid rgba(0, 224, 150, 0.25); }
.conn-result.fail { background: var(--color-critical-bg); border: 1px solid rgba(255, 77, 109, 0.25); }
.conn-result .pi { font-size: 1.2rem; flex-shrink: 0; margin-top: 1px; }
.conn-result.success .pi { color: var(--color-success); }
.conn-result.fail .pi { color: var(--color-critical); }
.conn-msg { font-size: 0.85rem; font-weight: 600; color: var(--text-primary); }
.conn-latency { font-size: 0.75rem; color: var(--text-secondary); margin-top: 3px; }

.config-actions { display: flex; gap: 10px; flex-wrap: wrap; }
</style>
