// =====================================================================
// [RUTAS] [GUARDIA DE NAVEGACION] [ROLES Y PERMISOS] Rutas del frontend
//
// QUE HACE: define las pantallas (URL -> vista) y protege las de administracion.
// COMO FUNCIONA:
//   1) cada ruta puede llevar meta (requiereAuth, soloInvitados, permiso, titulo).
//   2) [GUARDIA DE NAVEGACION] beforeEach asincrono: antes de entrar a /admin
//      verifica (o recupera con la cookie) la sesion, y revisa el permiso del rol.
//   3) afterEach actualiza el titulo del documento.
// QUIEN LO USA: src/main.ts (app.use(router)); las vistas y el layout navegan con RouterLink/router.push.
// SI QUIERES CAMBIAR ALGO:
//   - Para agregar una pantalla -> agrega un objeto en `routes` y crea la vista en src/views/.
//   - Para protegerla con permiso -> meta.permiso aqui, el permiso en src/utils/permisos.ts
//     (espejo de backend/src/domain/permisos.ts) y requierePermiso en backend/src/routes/index.ts.
//   - Para cambiar la redireccion al no tener sesion -> edita beforeEach (aqui).
//   - Para cambiar el titulo de la pestania -> meta.titulo de la ruta o afterEach (aqui).
// =====================================================================
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import type { Permiso } from '../utils/permisos';
import EncuestasView from '../views/EncuestasView.vue';

/**
 * [TIPOS] RouteMeta: datos extra que puede tener cada ruta (campo `meta`).
 * requiereAuth: exige sesion. soloInvitados: solo sin sesion (login).
 * permiso: permiso minimo (utils/permisos.ts). titulo: texto de la pestania del navegador.
 */
declare module 'vue-router' {
  interface RouteMeta {
    requiereAuth?: boolean;
    soloInvitados?: boolean;
    permiso?: Permiso;
    titulo?: string;
  }
}

/**
 * [RUTAS] routes: tabla de rutas del frontend.
 * SI QUIERES CAMBIAR:
 *   - Para agregar una pantalla nueva -> crea la vista en src/views/, agrega aqui un
 *     objeto { path, name, component: () => import('../views/NuevaView.vue'), meta }.
 *   - Para protegerla con permiso -> pon meta: { requiereAuth: true, permiso: 'xxx:yyy' }.
 *     El permiso debe existir en src/utils/permisos.ts (tipo Permiso y PERMISOS_POR_ROL),
 *     que es espejo de backend/src/domain/permisos.ts; tambien protege el endpoint
 *     con requierePermiso('xxx:yyy') en backend/src/routes/index.ts (la seguridad real
 *     esta en el backend; esto solo oculta pantallas).
 *   - Para agregar un enlace de menu -> edita src/layouts/MainLayout.vue.
 */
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

/** [RUTAS] router: instancia con historial HTML5 (URLs limpias; por eso vercel.json reescribe todo a /index.html). */
const router = createRouter({
  history: createWebHistory(),
  routes,
});

// ---------------------------------------------------------------------
// [GUARDIA DE NAVEGACION] control de acceso asincrono
// ---------------------------------------------------------------------
/**
 * [GUARDIA DE NAVEGACION] beforeEach: corre antes de cada cambio de ruta.
 * COMO FUNCIONA: 1) si la ruta tiene meta.requiereAuth, llama auth.asegurarSesion()
 * (usa el token en memoria o lo recupera con la cookie de refresco). 2) sin sesion
 * -> redirige a AdminLogin con ?redirect=<ruta original>. 3) con sesion pero sin
 * el meta.permiso (auth.puede) -> redirige a Encuestas. 4) si la ruta es
 * soloInvitados y ya hay sesion -> redirige a Admin.
 * RECIBE: la ruta destino `to`. DEVUELVE: true (continuar) o una ruta alternativa.
 * SI QUIERES CAMBIAR: a donde se redirige -> edita los `name` aqui (deben existir en `routes`);
 *   el permiso de cada ruta -> meta en `routes`; la matriz de roles -> src/utils/permisos.ts.
 */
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

// [RUTAS] despues de navegar, pone el titulo de la pestania segun meta.titulo
router.afterEach((to) => {
  document.title = `${to.meta.titulo ?? 'Encuestas'} • AntiFraude`;
});

export default router;
