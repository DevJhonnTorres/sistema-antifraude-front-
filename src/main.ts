// =====================================================================
// [CONFIGURACION] Punto de entrada del frontend
//
// QUE HACE: arranca la aplicacion Vue y conecta las piezas globales.
// COMO FUNCIONA:
//   1) crea la app y registra Pinia.
//   2) conecta la tienda auth con el cliente HTTP (configurarAutenticacion).
//   3) registra el router y 4) monta la app en #app (index.html). Carga style.css (estilos globales).
// QUIEN LO USA: lo carga index.html como modulo (vite).
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar que pasa cuando la sesion expira -> edita alExpirar (aqui).
//   - Para agregar un plugin global (ej: otra libreria) -> app.use(...) aqui.
//   - Para cambiar los estilos globales -> src/style.css.
// =====================================================================
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { configurarAutenticacion } from './services/http';
import { useAuthStore } from './stores/auth';
import './style.css';

// [CONFIGURACION] 1) crea la app Vue y registra Pinia (las tiendas)
const app = createApp(App);
const pinia = createPinia();
app.use(pinia);

// [INTERCEPTOR] [AUTENTICACION] 2) conecta la tienda de sesion con el cliente HTTP:
//   - obtenerToken: de donde sale el access token (memoria de la tienda auth)
//   - refrescar: como pedir uno nuevo (cookie HttpOnly)
//   - alExpirar: si el refresh falla, limpia la sesion y, si estabas en una
//     ruta protegida, te manda al login guardando la ruta en ?redirect=
const auth = useAuthStore(pinia);
configurarAutenticacion({
  obtenerToken: () => auth.accessToken,
  refrescar: () => auth.refrescar(),
  alExpirar: () => {
    auth.limpiar();
    if (router.currentRoute.value.meta.requiereAuth) {
      void router.push({ name: 'AdminLogin', query: { redirect: router.currentRoute.value.fullPath } });
    }
  },
});

// [RUTAS] 3) registra el router y 4) monta la app en <div id="app"> de index.html
app.use(router);
app.mount('#app');
