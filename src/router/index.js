import { createRouter, createWebHistory } from 'vue-router';
import { authenticationGuard } from '../iam/services/authentication.guard.js';

// ─── Lazy-loaded routes ────────────────────────────────────────────────────
const HomeComponent                  = () => import('../public/pages/home.component.vue');
const PageNotFoundComponent          = () => import('../public/pages/page-not-found.component.vue');
const SignInComponent                = () => import('../iam/pages/sign-in.component.vue');
const SignUpComponent                = () => import('../iam/pages/sign-up.component.vue');
const NotificationManagement         = () => import('../alertSystem/pages/notification-management.component.vue');
const MonitoringManagement           = () => import('../monitoring/pages/textilMachine-management.component.vue');
const ConfigurationPage              = () => import('../machine-configuration/pages/ConfigurationPage.vue');
const MaintenanceManagement          = () => import('../maintenance/pages/maintenance-management.component.vue');
const MaintenanceList                = () => import('../maintenance/pages/MaintenanceList.vue');
const CreateMaintenancePage          = () => import('../maintenance/pages/CreateMaintenancePage.vue');
const DataAnalyticsManagement        = () => import('../analytics/pages/data-analytics-management.vue');
const AssignUsersManagement          = () => import('../assignUsers/pages/assign-user.management.component.vue');
const SubscriptionManagement         = () => import('../subscriptions-and-payments/pages/subscriptions-and-payments-management.component.vue');
const ProfileManagement              = () => import('../profiles/pages/profile-management.vue');
const PlanningTaskList               = () => import('../planningTask/pages/PlanningTaskList.vue');
const CreatePlanningTaskPage         = () => import('../planningTask/pages/CreatePlanningTaskPage.vue');

// ─── Route definitions ─────────────────────────────────────────────────────
const routes = [
  // Default redirect
  { path: '/',        redirect: { name: 'home' } },

  // Auth (bypass layout shell)
  { path: '/sign-in', name: 'sign-in', component: SignInComponent, meta: { title: 'Iniciar Sesión', public: true } },
  { path: '/sign-up', name: 'sign-up', component: SignUpComponent, meta: { title: 'Crear Cuenta',   public: true } },

  // Dashboard
  { path: '/home', name: 'home', component: HomeComponent, meta: { title: 'Dashboard' } },

  // Machine module
  { path: '/machine/monitoring',                          name: 'Monitoring',             component: MonitoringManagement,    meta: { title: 'Monitoreo' } },
  { path: '/machine/monitoring/configuration/:id',        name: 'machine-configuration',  component: ConfigurationPage,       meta: { title: 'Configuración' }, props: true },
  { path: '/machine/maintenance',                         name: 'Maintenance',            component: MaintenanceManagement,   meta: { title: 'Mantenimiento' } },
  { path: '/machine/notifications',                       name: 'notifications',          component: NotificationManagement,  meta: { title: 'Notificaciones' } },
  { path: '/machine/data-analytics',                      name: 'Analytics',              component: DataAnalyticsManagement, meta: { title: 'Analítica' } },

  // Maintenance scheduling module
  { path: '/maintenances',          name: 'maintenanceList',    component: MaintenanceList,         meta: { title: 'Lista de Mantenimientos' } },
  { path: '/maintenances/create',   name: 'createMaintenance',  component: CreateMaintenancePage,   meta: { title: 'Nuevo Mantenimiento' } },

  // Planning tasks module
  { path: '/tasks',           name: 'planningTasks',      component: PlanningTaskList,        meta: { title: 'Tareas Planificadas' } },
  { path: '/planning/create', name: 'createPlanningTask', component: CreatePlanningTaskPage,  meta: { title: 'Nueva Tarea' } },

  // User module
  { path: '/user/assign-user',  name: 'assignUser',   component: AssignUsersManagement,  meta: { title: 'Usuarios' } },
  { path: '/user/subscription', name: 'Subscription', component: SubscriptionManagement, meta: { title: 'Suscripción' } },
  { path: '/user/profile',      name: 'profile',      component: ProfileManagement,       meta: { title: 'Perfil' } },

  // 404
  { path: '/:pathMatch(.*)*', name: 'not-found', component: PageNotFoundComponent, meta: { title: 'No encontrado' } },
];

// ─── Router instance ───────────────────────────────────────────────────────
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to, from, next) => {
  document.title = `DyeTex | ${to.meta.title || 'App'}`;
  authenticationGuard(to, from, next);
});

export default router;
