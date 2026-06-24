<script>
import { defineComponent, ref, computed } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { useAuthenticationStore } from './iam/services/authentication.store.js';
import LanguageSwitcher from './public/components/language-switcher.component.vue';
import AuthenticationSection from './iam/components/authentication-section.component.vue';

export default defineComponent({
  name: 'App',
  components: { RouterLink, RouterView, LanguageSwitcher, AuthenticationSection },
  setup() {
    const authStore = useAuthenticationStore();
    const route = useRoute();
    const sidebarOpen = ref(true);

    const isAuthPage = computed(() =>
      route.name === 'sign-in' || route.name === 'sign-up'
    );

    const navItems = [
      { label: 'option.home',          to: '/home',                    icon: 'pi-home' },
      { label: 'option.monitoring',    to: '/machine/monitoring',      icon: 'pi-desktop' },
      { label: 'option.maintenance',   to: '/machine/maintenance',     icon: 'pi-wrench' },
      { label: 'option.data-analytics',to: '/machine/data-analytics',  icon: 'pi-chart-bar' },
      { label: 'option.assign-user',   to: '/user/assign-user',        icon: 'pi-users' },
      { label: 'option.tasks',          to: '/tasks',                   icon: 'pi-list-check' },
      { label: 'option.maintenances',   to: '/maintenances',            icon: 'pi-calendar' },
    ];

    return { authStore, sidebarOpen, navItems, isAuthPage };
  }
});
</script>

<template>
  <pv-toast />
  <pv-confirm-dialog />

  <!-- Auth pages — full width, no shell -->
  <template v-if="isAuthPage">
    <router-view />
  </template>

  <!-- App shell — sidebar + content -->
  <template v-else>
    <div class="app-shell">
      <!-- Sidebar -->
      <aside class="sidebar" :class="{ collapsed: !sidebarOpen }">
        <div class="sidebar-brand">
          <img src="../public/DyeTex.png" alt="DyeTex" class="brand-logo" />
          <span class="brand-name" v-show="sidebarOpen">DyeTex</span>
        </div>

        <nav class="sidebar-nav">
          <router-link
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="nav-item"
            active-class="active"
          >
            <i :class="['pi', item.icon]" class="nav-icon"></i>
            <span class="nav-label" v-show="sidebarOpen">{{ $t(item.label) }}</span>
          </router-link>
        </nav>

        <div class="sidebar-bottom">
          <router-link to="/machine/notifications" class="nav-item" active-class="active">
            <i class="pi pi-bell nav-icon"></i>
            <span class="nav-label" v-show="sidebarOpen">Alertas</span>
          </router-link>
          <router-link to="/user/profile" class="nav-item" active-class="active">
            <i class="pi pi-user nav-icon"></i>
            <span class="nav-label" v-show="sidebarOpen">Perfil</span>
          </router-link>
          <router-link to="/user/subscription" class="nav-item" active-class="active">
            <i class="pi pi-credit-card nav-icon"></i>
            <span class="nav-label" v-show="sidebarOpen">Suscripción</span>
          </router-link>
        </div>
      </aside>

      <!-- Main area -->
      <div class="main-area">
        <!-- Top bar -->
        <header class="topbar">
          <button class="topbar-toggle" @click="sidebarOpen = !sidebarOpen" :title="sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'">
            <i class="pi pi-bars"></i>
          </button>
          <div class="topbar-right">
            <language-switcher />
            <authentication-section />
          </div>
        </header>

        <!-- Page content -->
        <main class="page-content">
          <router-view />
        </main>
      </div>
    </div>
  </template>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  background: var(--color-bg);
}

/* ===== SIDEBAR ===== */
.sidebar {
  width: var(--sidebar-width);
  min-height: 100vh;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  transition: width 0.2s ease;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow: hidden;
}
.sidebar.collapsed { width: 64px; }

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 18px;
  border-bottom: 1px solid var(--color-border);
  height: var(--header-height);
  flex-shrink: 0;
}
.brand-logo {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  flex-shrink: 0;
  object-fit: contain;
}
.brand-name {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--color-accent);
  white-space: nowrap;
  overflow: hidden;
}

.sidebar-nav {
  flex: 1;
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
}
.sidebar-bottom {
  padding: 12px 8px;
  border-top: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
  text-decoration: none;
}
.nav-item:hover {
  background: var(--color-surface-2);
  color: var(--text-primary);
}
.nav-item.active {
  background: var(--color-accent-dim);
  color: var(--color-accent);
}
.nav-item.active .nav-icon { color: var(--color-accent); }
.nav-icon {
  font-size: 1rem;
  flex-shrink: 0;
  width: 20px;
  text-align: center;
}
.nav-label { overflow: hidden; white-space: nowrap; }

/* ===== MAIN AREA ===== */
.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 100vh;
}

.topbar {
  height: var(--header-height);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  z-index: 50;
}
.topbar-toggle {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 6px;
  border-radius: var(--radius-sm);
  font-size: 1rem;
  transition: color 0.15s;
  display: flex;
  align-items: center;
}
.topbar-toggle:hover { color: var(--text-primary); background: var(--color-surface-2); }
.topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-content {
  flex: 1;
  overflow-y: auto;
}
</style>
