// =====================================================================
// [CONFIGURACION] Punto de entrada del frontend
// =====================================================================
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { configurarAutenticacion } from './services/http';
import { useAuthStore } from './stores/auth';
import './style.css';

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);

// [INTERCEPTOR] [AUTENTICACION] conecta la tienda de sesion con el cliente HTTP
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

app.use(router);
app.mount('#app');
