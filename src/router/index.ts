// =====================================================================
// [RUTAS] Rutas del frontend
// [GUARDIA DE NAVEGACION] beforeEach asincrono: antes de entrar a /admin
// verifica (o recupera con la cookie) la sesion, y revisa el permiso del rol.
// =====================================================================
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import type { Permiso } from '../utils/permisos';
import EncuestasView from '../views/EncuestasView.vue';

// [TIPOS] datos extra que puede tener cada ruta
declare module 'vue-router' {
  interface RouteMeta {
    requiereAuth?: boolean;
    soloInvitados?: boolean;
    permiso?: Permiso;
    titulo?: string;
  }
}

const routes: RouteRecordRaw[] = [
  // [VISTA ENCUESTAS] lista publica
  { path: '/', name: 'Encuestas', component: EncuestasView, meta: { titulo: 'Encuestas' } },
  // [VISTA VOTAR] formulario de voto (carga diferida)
  {
    path: '/votar/:id',
    name: 'Votar',
    component: () => import('../views/VotarView.vue'),
    props: true,
    meta: { titulo: 'Votar' },
  },
  // [VISTA LOGIN] solo si NO hay sesion
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('../views/AdminLoginView.vue'),
    meta: { soloInvitados: true, titulo: 'Acceso de administrador' },
  },
  // [VISTA ADMIN] protegida
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('../views/AdminView.vue'),
    meta: { requiereAuth: true, permiso: 'encuestas:leer', titulo: 'Panel de administracion' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// ---------------------------------------------------------------------
// [GUARDIA DE NAVEGACION] control de acceso asincrono
// ---------------------------------------------------------------------
router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (to.meta.requiereAuth) {
    const conSesion = await auth.asegurarSesion();
    if (!conSesion) return { name: 'AdminLogin', query: { redirect: to.fullPath } };
    if (to.meta.permiso && !auth.puede(to.meta.permiso)) return { name: 'Encuestas' };
  }

  // si ya tiene sesion no tiene sentido ver el login
  if (to.meta.soloInvitados && (await auth.asegurarSesion())) return { name: 'Admin' };

  return true;
});

router.afterEach((to) => {
  document.title = `${to.meta.titulo ?? 'Encuestas'} • AntiFraude`;
});

export default router;
