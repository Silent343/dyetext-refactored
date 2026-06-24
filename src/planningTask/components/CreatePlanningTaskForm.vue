<!-- This component is superseded by CreatePlanningTaskPage.vue -->
<!-- Kept for backward compatibility -->
<script setup>
import { useRouter } from 'vue-router';
const router = useRouter();
</script>
<template>
  <div class="dt-card" style="padding:20px;text-align:center;">
    <p style="color:var(--text-secondary)">Usa la página completa de creación de tareas.</p>
    <button class="btn-primary" style="margin-top:12px" @click="router.push({ name: 'createPlanningTask' })">
      <i class="pi pi-external-link"></i> Ir a crear tarea
    </button>
  </div>
</template>
