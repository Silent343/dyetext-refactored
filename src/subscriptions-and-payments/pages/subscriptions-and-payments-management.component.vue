<script>
import { UserCardService } from '../services/user-card.service.js';

const planFeatures = [
  'Separación de espacio de trabajo por equipo o departamento',
  'Detección de patrones con IA para fallos mecánicos y eléctricos',
  'Actualizaciones de estado de máquinas en tiempo real',
  'Visualización de flujos de mantenimiento y layouts de planta',
  'Invitación de proveedores externos con control de acceso por rol',
];

export default {
  name: 'subscriptions-management',
  data() {
    return {
      cards: [],
      loading: true,
      showAddCard: false,
      form: { number_card: '', expiration_date: '', cvv: '', user_name: '', country: 'Perú' },
      formErrors: {},
      saving: false,
      planFeatures,
    };
  },
  methods: {
    validate() {
      const e = {};
      if (!this.form.number_card.trim()) e.number_card = 'Requerido';
      if (!this.form.expiration_date.trim()) e.expiration_date = 'Requerido';
      if (!this.form.cvv.trim()) e.cvv = 'Requerido';
      if (!this.form.user_name.trim()) e.user_name = 'Requerido';
      this.formErrors = e;
      return Object.keys(e).length === 0;
    },
    async addCard() {
      if (!this.validate()) return;
      this.saving = true;
      try {
        const svc = new UserCardService();
        const r = await svc.create({ ...this.form });
        this.cards.push(r.data);
        this.showAddCard = false;
        this.form = { number_card: '', expiration_date: '', cvv: '', user_name: '', country: 'Perú' };
        this.$toast.add({ severity: 'success', summary: 'Tarjeta agregada', life: 3000 });
      } catch (e) {
        this.$toast.add({ severity: 'error', summary: 'Error al guardar', life: 3000 });
      }
      this.saving = false;
    },
    async removeCard(c) {
      if (!confirm('¿Eliminar esta tarjeta?')) return;
      const svc = new UserCardService();
      await svc.delete(c.id);
      this.cards = this.cards.filter(x => x.id !== c.id);
      this.$toast.add({ severity: 'success', summary: 'Tarjeta eliminada', life: 2500 });
    },
    formatCardNumber(v) {
      const digits = v.replace(/\D/g, '').slice(0, 16);
      this.form.number_card = digits.replace(/(.{4})/g, '$1 ').trim();
    },
  },
  async created() {
    const svc = new UserCardService();
    try {
      const r = await svc.getAll();
      this.cards = r.data;
    } catch (e) { console.error(e); }
    this.loading = false;
  },
};
</script>

<template>
  <div class="page-container sub-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Suscripción y pagos</h1>
        <p class="page-subtitle">Gestiona tu plan y métodos de pago</p>
      </div>
    </div>

    <div class="sub-layout">
      <!-- Plan section -->
      <div class="plan-section">
        <div class="plan-card dt-card">
          <div class="plan-badge">Enterprise</div>
          <div class="plan-price">
            <span class="plan-amount">$50</span>
            <span class="plan-period">/ mes</span>
          </div>
          <p class="plan-desc">Colabora de forma segura en el mantenimiento de tus máquinas, incluso con equipos externos.</p>
          <div class="plan-features">
            <div class="plan-feature" v-for="f in planFeatures" :key="f">
              <i class="pi pi-check sev-success"></i>
              <span>{{ f }}</span>
            </div>
          </div>
          <div class="plan-status active">
            <i class="pi pi-check-circle"></i>
            Plan activo
          </div>
        </div>
      </div>

      <!-- Payment methods -->
      <div class="payment-section">
        <div class="section-header-row">
          <h2 class="section-head">Métodos de pago</h2>
          <button class="btn-primary" @click="showAddCard = true" v-if="!showAddCard">
            <i class="pi pi-plus"></i> Agregar tarjeta
          </button>
        </div>

        <div v-if="loading" class="empty-state dt-card"><i class="pi pi-spin pi-spinner"></i></div>

        <div v-else class="cards-list">
          <div v-for="c in cards" :key="c.id" class="payment-card-widget">
            <div class="pcw-chip"></div>
            <div class="pcw-number">•••• •••• •••• {{ c.number_card?.split(' ')[3] || '••••' }}</div>
            <div class="pcw-footer">
              <div>
                <div class="pcw-label">Titular</div>
                <div class="pcw-value">{{ c.user_name }}</div>
              </div>
              <div>
                <div class="pcw-label">Vence</div>
                <div class="pcw-value">{{ c.expiration_date }}</div>
              </div>
              <div>
                <div class="pcw-label">País</div>
                <div class="pcw-value">{{ c.country }}</div>
              </div>
              <button class="btn-danger pcw-remove" @click="removeCard(c)">
                <i class="pi pi-trash"></i>
              </button>
            </div>
          </div>

          <div v-if="cards.length === 0 && !showAddCard" class="empty-state dt-card">
            <i class="pi pi-credit-card"></i>
            <p>Sin tarjetas registradas</p>
            <button class="btn-primary" @click="showAddCard = true"><i class="pi pi-plus"></i> Agregar tarjeta</button>
          </div>
        </div>

        <div class="add-card-form dt-card" v-if="showAddCard">
          <div class="form-panel-header">
            <h3 class="form-panel-title">Nueva tarjeta</h3>
            <button class="close-btn" @click="showAddCard = false"><i class="pi pi-times"></i></button>
          </div>
          <div class="form-grid cols-2" style="margin-top: 16px">
            <div class="form-field" style="grid-column: span 2">
              <label class="form-label">Número de tarjeta *</label>
              <input class="form-input" :value="form.number_card" @input="formatCardNumber($event.target.value)" placeholder="0000 0000 0000 0000" maxlength="19" :class="{ error: formErrors.number_card }"/>
            </div>
            <div class="form-field">
              <label class="form-label">Vencimiento *</label>
              <input class="form-input" v-model="form.expiration_date" placeholder="MM/YY" :class="{ error: formErrors.expiration_date }"/>
            </div>
            <div class="form-field">
              <label class="form-label">CVV *</label>
              <input class="form-input" v-model="form.cvv" type="password" placeholder="•••" :class="{ error: formErrors.cvv }"/>
            </div>
            <div class="form-field">
              <label class="form-label">Titular *</label>
              <input class="form-input" v-model="form.user_name" placeholder="Nombre en la tarjeta" :class="{ error: formErrors.user_name }"/>
            </div>
            <div class="form-field">
              <label class="form-label">País</label>
              <select class="form-select" v-model="form.country">
                <option>Perú</option><option>México</option><option>Colombia</option><option>Argentina</option>
              </select>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn-secondary" @click="showAddCard = false">Cancelar</button>
            <button class="btn-primary" @click="addCard" :disabled="saving">
              <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-credit-card'"></i>
              {{ saving ? 'Guardando…' : 'Agregar tarjeta' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sub-page { max-width: 1000px; }
.sub-layout { display: grid; grid-template-columns: 320px 1fr; gap: 24px; align-items: start; }
@media (max-width: 860px) { .sub-layout { grid-template-columns: 1fr; } }

.plan-card { padding: 28px; display: flex; flex-direction: column; gap: 16px; }
.plan-badge { display: inline-flex; padding: 4px 14px; background: var(--color-accent-dim); color: var(--color-accent); border-radius: 999px; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; width: fit-content; }
.plan-price { display: flex; align-items: flex-end; gap: 4px; }
.plan-amount { font-family: var(--font-display); font-size: 3rem; font-weight: 700; color: var(--text-primary); line-height: 1; }
.plan-period { font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 6px; }
.plan-desc { font-size: 0.83rem; color: var(--text-secondary); line-height: 1.5; }
.plan-features { display: flex; flex-direction: column; gap: 10px; padding: 14px 0; border-top: 1px solid var(--color-border); }
.plan-feature { display: flex; gap: 8px; font-size: 0.8rem; color: var(--text-secondary); align-items: flex-start; }
.plan-status { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: var(--radius-md); font-size: 0.82rem; font-weight: 700; }
.plan-status.active { background: var(--color-success-bg); color: var(--color-success); }

.section-header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.section-head { font-family: var(--font-display); font-size: 1rem; font-weight: 700; }

.cards-list { display: flex; flex-direction: column; gap: 12px; }

.payment-card-widget {
  background: linear-gradient(135deg, #1e2433 0%, #252c3d 50%, #1a1f2e 100%);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: 24px;
  position: relative;
  overflow: hidden;
}
.payment-card-widget::before {
  content: '';
  position: absolute;
  top: -40%; right: -10%;
  width: 200px; height: 200px;
  background: radial-gradient(circle, rgba(0,201,167,0.12) 0%, transparent 70%);
  border-radius: 50%;
}
.pcw-chip { width: 36px; height: 28px; background: linear-gradient(135deg, #d4a017, #f0c040); border-radius: 5px; margin-bottom: 20px; }
.pcw-number { font-family: var(--font-display); font-size: 1.3rem; letter-spacing: 0.15em; color: var(--text-primary); margin-bottom: 20px; }
.pcw-footer { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.pcw-label { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); margin-bottom: 3px; }
.pcw-value { font-family: var(--font-display); font-size: 0.85rem; font-weight: 600; color: var(--text-primary); }
.pcw-remove { margin-left: auto; padding: 6px 12px; }

.add-card-form { padding: 24px; margin-top: 12px; }
.form-panel-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0; }
.form-panel-title { font-family: var(--font-display); font-size: 1rem; font-weight: 700; color: var(--text-primary); }
.close-btn { background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: 5px; font-size: 1rem; border-radius: var(--radius-sm); }
.form-actions { display: flex; gap: 10px; justify-content: flex-end; padding-top: 14px; border-top: 1px solid var(--color-border); margin-top: 12px; }
.form-input.error { border-color: var(--color-critical); }
</style>
