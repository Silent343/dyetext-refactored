# DyeTex – Frontend Refactored

Plataforma SaaS para monitoreo IoT de maquinaria textil. Vue 3 + PrimeVue 4 + json-server.

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Vue 3 (Options API + Composition API) |
| UI | PrimeVue 4, PrimeFlex, PrimeIcons |
| Estado | Pinia |
| Router | Vue Router 4 |
| HTTP | Axios (via `http.instance`) |
| Gráficos | vue-chartjs + Chart.js |
| i18n | vue-i18n (ES / EN) |
| Backend mock | json-server 0.17 |
| Build | Vite 6 |

## Arranque rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Terminal A — json-server (mock API)
npx json-server --watch server/db.json --routes server/routes.json --port 3001

# 3. Terminal B — Vite dev server
npm run dev
```

Abre `http://localhost:5173`. Ingresa con cualquier usuario/contraseña (auth con fallback de desarrollo).

## Variables de entorno (`.env.development`)

```
VITE_API_BASE_URL                   = http://localhost:3001/api/v1
VITE_TEXTILE_MACHINES_ENDPOINT_PATH = /assets/textile-machines
VITE_MACHINES_INFORMATION_ENDPOINT_PATH = /assets/textile-machine/machine-informations
VITE_MACHINE_INFO_ENDPOINT_PATH     = /assets/textile-machine/machine-informations
VITE_ASSIGN_USER_ENDPOINT_PATH      = /users/textiles-machine
VITE_USER_CARDS_ENDPOINT_PATH       = /subscription/user/payment-cards
VITE_NOTIFICATION_ENDPOINT_PATH     = /monitoring/textiles-machine/notification
VITE_TASKS_ENDPOINT_PATH            = /designandplanning/textiles-machine/tasks
VITE_PROFILES_ENDPOINT_PATH         = /profiles
```

## Estructura de módulos

```
src/
├── alertSystem/        Notificaciones y alertas
├── analytics/          Dashboard de analítica con Chart.js
├── assignUsers/        Gestión de usuarios y permisos
├── iam/                Autenticación (sign-in, sign-up, guard, store)
├── machine-configuration/  Configuración de conexión de máquinas
├── maintenance/        Mantenimiento (panel detalle + cronograma)
├── monitoring/         Monitoreo de máquinas textiles
├── planningTask/       Tareas de planificación (CRUD completo)
├── profiles/           Perfil de usuario
├── public/             Home dashboard + 404
└── subscriptions-and-payments/  Suscripción y tarjetas
```

## Rutas principales

| Path | Nombre | Vista |
|------|--------|-------|
| `/home` | home | Dashboard con KPIs y alertas |
| `/machine/monitoring` | Monitoring | Grid de máquinas con sensores |
| `/machine/monitoring/configuration/:id` | machine-configuration | Config de conexión |
| `/machine/maintenance` | Maintenance | Panel detalle con assets |
| `/machine/notifications` | notifications | Lista de alertas |
| `/machine/data-analytics` | Analytics | Gráficos Chart.js |
| `/tasks` | planningTasks | Lista de tareas planificadas |
| `/planning/create` | createPlanningTask | Crear/editar tarea |
| `/maintenances` | maintenanceList | Cronograma de mantenimiento |
| `/maintenances/create` | createMaintenance | Registrar mantenimiento |
| `/user/assign-user` | assignUser | Gestión de usuarios |
| `/user/subscription` | Subscription | Suscripción y pagos |
| `/user/profile` | profile | Perfil de usuario |

## Decisiones de diseño

- **Tema**: Dark industrial — fondo `#0f1117`, acento eléctrico `#00c9a7`, tipografía Inter + Space Grotesk
- **Layout**: Sidebar colapsable (240px / 64px) + topbar sticky con idioma y sesión
- **Sin overlays de pantalla completa**: formularios de creación usan modales centrados con backdrop o paneles inline
- **DDD + Clean Architecture**: entidades en `model/`, servicios en `services/`, páginas en `pages/`, componentes en `components/`
- **Auth con fallback dev**: si el backend mock falla, el sign-in igual permite el acceso en desarrollo

## Datos de prueba (`server/db.json`)

- 6 máquinas textiles (`tm-001` a `tm-006`) con distintos estados
- 6 registros de información de máquinas con sensores (temperatura, vibración, energía, velocidad)
- 5 usuarios con perfiles, roles y permisos
- 2 tarjetas de pago
- 6 tareas de planificación con distintas prioridades y estados
- 7 notificaciones con distintas severidades
- 1 perfil de usuario admin
