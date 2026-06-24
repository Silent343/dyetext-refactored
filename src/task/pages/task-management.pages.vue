<script setup>
// This page is superseded by the planningTask module
// Redirect to planningTasks for backward compatibility
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter();
onMounted(() => router.replace({ name: 'planningTasks' }));
</script>
<template><div class="empty-state"><i class="pi pi-spin pi-spinner empty-icon"></i></div></template>
