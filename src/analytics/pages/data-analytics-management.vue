<script>
import DataAnalyticsChart from '../components/data-analytics-chart.component.vue';

export default {
  name: 'data-analytics-management',
  components: { DataAnalyticsChart },
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ $t('option.data-analytics') }}</h1>
        <p class="page-subtitle">Métricas de rendimiento y estado operativo de la planta</p>
      </div>
    </div>
    <data-analytics-chart />
  </div>
</template>
