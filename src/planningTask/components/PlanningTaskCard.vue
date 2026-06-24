<script setup>
defineProps({ task: { type: Object, required: true } });
const priorityClass = { critical: 'sev-critical', high: 'sev-warning', medium: 'sev-info', low: 'sev-success' };
const statusLabel   = { pending: 'Pendiente', in_progress: 'En progreso', completed: 'Completada' };
</script>

<template>
  <div class="task-card dt-card">
    <div class="task-top">
      <span class="task-machine"><i class="pi pi-cog"></i> {{ task.machine_name || '—' }}</span>
      <span :class="priorityClass[task.priority] || 'sev-info'" class="priority-badge">{{ task.priority }}</span>
    </div>
    <p class="task-desc">{{ task.description }}</p>
    <div class="task-meta">
      <span><i class="pi pi-calendar"></i> {{ task.due_date }}</span>
      <span class="task-status">{{ statusLabel[task.status] || task.status }}</span>
    </div>
  </div>
</template>

<style scoped>
.task-card { padding: 14px 18px; display: flex; flex-direction: column; gap: 8px; }
.task-top { display: flex; align-items: center; justify-content: space-between; }
.task-machine { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; font-weight: 600; color: var(--color-accent); }
.priority-badge { padding: 2px 10px; border-radius: 100px; font-size: 0.73rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
.sev-critical { background: rgba(239,68,68,0.15); color: #f87171; border: 1px solid rgba(239,68,68,0.3); }
.sev-warning  { background: rgba(251,191,36,0.12); color: #fbbf24; border: 1px solid rgba(251,191,36,0.3); }
.sev-info     { background: rgba(96,165,250,0.12); color: #60a5fa; border: 1px solid rgba(96,165,250,0.3); }
.sev-success  { background: rgba(52,211,153,0.12); color: #34d399; border: 1px solid rgba(52,211,153,0.3); }
.task-desc { font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; }
.task-meta { display: flex; align-items: center; justify-content: space-between; font-size: 0.78rem; color: var(--text-muted); }
.task-meta .pi { margin-right: 4px; }
.task-status { font-weight: 600; color: var(--text-secondary); }
</style>
