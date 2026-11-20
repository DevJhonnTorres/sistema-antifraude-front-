<script setup lang="ts">
// =====================================================================
// [ENCABEZADO] [MENU NAVEGACION] [PIE DE PAGINA] [LAYOUT] Layout general
// QUE HACE: marco comun de TODAS las pantallas: barra superior (marca, menu y
//   estado de sesion), area de contenido (slot) y pie de pagina.
// COMO FUNCIONA:
//   1. Recibe la vista actual en el <slot /> (App.vue pone <RouterView /> dentro).
//   2. Lee auth.admin y auth.autenticado (tienda src/stores/auth.ts) para mostrar
//      "Nombre · Rol" en el indicador de sesion, o "Conexion segura" si no hay sesion.
//   3. El menu sale del arreglo "enlaces"; RouterLink marca como activo el enlace de la ruta actual.
//   4. No tiene estados cargando/error/vacio: es solo estructura.
// QUIEN LO USA: src/App.vue (envuelve toda la aplicacion).
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca las etiquetas [MENU NAVEGACION], [ENCABEZADO] o
//     [PIE DE PAGINA] en la plantilla.
//   - Para agregar un enlace al menu -> arreglo "enlaces" aqui (nombre, ruta, icono de lucide-vue-next);
//     la ruta debe existir en src/router/index.ts.
//   - Para cambiar colores/espaciado -> bloque /* [ESTILOS] */ abajo o variables en src/style.css.
// =====================================================================
import { computed, type Component } from 'vue';
import { Lock, ShieldCheck, UserRound, Vote } from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth';
import { NOMBRE_ROL } from '../utils/permisos';

/** [MENU NAVEGACION] Enlace: forma de cada elemento del menu superior (texto, ruta del router e icono). */
interface Enlace {
  nombre: string;
  ruta: string;
  icono: Component;
}

/** [AUTENTICACION] auth: tienda de sesion; aqui solo se lee (admin conectado y si hay sesion). Ver src/stores/auth.ts. */
const auth = useAuthStore();

/** [MENU NAVEGACION] enlaces: botones del menu superior. SI QUIERES CAMBIAR: agrega o quita elementos { nombre, ruta, icono }; la ruta debe existir en src/router/index.ts. */
const enlaces: Enlace[] = [
  { nombre: 'Encuestas', ruta: '/', icono: Vote },
  { nombre: 'Panel de Admin', ruta: '/admin', icono: Lock },
];

/** [ENCABEZADO] sesionTexto: texto del indicador de sesion. COMO FUNCIONA: "Nombre · Rol" si hay admin conectado; si no, "Conexion segura". SI QUIERES CAMBIAR: los textos estan en este computed (los roles en NOMBRE_ROL, src/utils/permisos.ts). */
const sesionTexto = computed(() =>
  auth.admin ? `${auth.admin.nombre} · ${NOMBRE_ROL[auth.admin.rol]}` : 'Conexion segura',
);
</script>

<template>
  <div class="layout-wrapper">
    <!-- [ENCABEZADO] barra superior fija (marca + menu + estado de sesion). Se oculta el estado de sesion en pantallas chicas (ver @media al final de los estilos). -->
    <header class="navbar">
      <div class="navbar-container">
        <!-- [ENCABEZADO] logo / marca (vuelve al inicio "/"). Para cambiar el nombre edita "AntiFraude" y "Voto Seguro" (.brand-title y .brand-subtitle). -->
        <RouterLink to="/" class="brand">
          <div class="brand-icon">
            <ShieldCheck :size="22" stroke-width="2.5" />
          </div>
          <div class="brand-text">
            <span class="brand-title">AntiFraude</span>
            <span class="brand-subtitle">Voto Seguro</span>
          </div>
        </RouterLink>

        <!-- [MENU NAVEGACION] botones Encuestas / Panel de Admin (se generan con v-for del arreglo "enlaces"). Cada uno es un RouterLink a su ruta;
             la clase "activo" marca la pagina actual. -->
        <nav class="nav-links" aria-label="Navegacion principal">
          <RouterLink
            v-for="enlace in enlaces"
            :key="enlace.ruta"
            :to="enlace.ruta"
            class="nav-item"
            active-class="activo"
            :exact-active-class="enlace.ruta === '/' ? 'activo' : ''"
          >
            <component :is="enlace.icono" :size="17" />
            <span>{{ enlace.nombre }}</span>
          </RouterLink>
        </nav>

        <!-- [ENCABEZADO] indicador de sesion: muestra el admin conectado y su rol (sesionTexto); icono de usuario si hay sesion, escudo si no. -->
        <div class="status-indicator" :title="sesionTexto">
          <span class="pulse-dot"></span>
          <UserRound v-if="auth.autenticado" :size="14" />
          <ShieldCheck v-else :size="14" />
          <span class="status-text">{{ sesionTexto }}</span>
        </div>
      </div>
    </header>

    <!-- [CONTENIDO] aqui se pinta la vista de la ruta actual (el <slot /> recibe <RouterView /> desde App.vue) -->
    <main class="main-content">
      <div class="content-container">
        <slot />
      </div>
    </main>

    <!-- [PIE DE PAGINA] texto inferior. Para cambiarlo edita el <p class="footer-text"> de abajo. -->
    <footer class="footer">
      <div class="footer-container">
        <p class="footer-text">
          Sistema Anti-Fraude con Auditoria Criptografica •
          <span>Huella de dispositivo · Tokens de un solo uso · Cadena SHA-256</span>
        </p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* [ESTILOS] [ENCABEZADO] contenedor general de la pagina (.layout-wrapper: altura minima de pantalla, columna: navbar / contenido / pie). */
.layout-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-page);
}

/* [ESTILOS] [ENCABEZADO] Navbar: barra superior pegada arriba (.navbar, con desenfoque) y su contenedor centrado (.navbar-container). */
.navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-color);
}

.navbar-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

/* [ESTILOS] [ENCABEZADO] Brand: logo con icono degradado (.brand-icon) y textos (.brand-title, .brand-subtitle). */
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
}

.brand-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(79, 70, 229, 0.3);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-title {
  font-weight: 800;
  font-size: 1.125rem;
  color: var(--text-main);
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.brand-subtitle {
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--primary);
}

/* [ESTILOS] [MENU NAVEGACION] Nav links: caja gris con los enlaces (.nav-links), cada enlace (.nav-item) y el activo (.nav-item.activo). */
.nav-links {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f1f5f9;
  padding: 4px;
  border-radius: var(--radius-lg);
  border: 1px solid #e2e8f0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-muted);
  text-decoration: none;
  transition: all 0.2s ease;
}

.nav-item:hover {
  color: var(--text-main);
}

.nav-item.activo {
  background: #ffffff;
  color: var(--primary);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* [ESTILOS] [ENCABEZADO] Status indicator: pastilla verde de sesion (.status-indicator) y punto parpadeante (.pulse-dot con @keyframes pulse). */
.status-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: var(--radius-full);
  color: #065f46;
  font-size: 0.75rem;
  font-weight: 600;
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.3);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5);
  }
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 5px rgba(16, 185, 129, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
  }
}

/* [ESTILOS] [CONTENIDO] Main: area central (.main-content) y ancho maximo del contenido (.content-container, 1000px). */
.main-content {
  flex: 1;
  padding: 32px 24px;
}

.content-container {
  max-width: 1000px;
  margin: 0 auto;
}

/* [ESTILOS] [PIE DE PAGINA] Footer: franja inferior (.footer) y su texto (.footer-text). */
.footer {
  border-top: 1px solid var(--border-color);
  padding: 20px 24px;
  background-color: #ffffff;
  text-align: center;
}

.footer-container {
  max-width: 1000px;
  margin: 0 auto;
}

.footer-text {
  font-size: 0.8125rem;
  color: var(--text-light);
  margin: 0;
}

.footer-text span {
  color: var(--text-muted);
  font-weight: 600;
}

/* [ESTILOS] [ENCABEZADO] responsive: en pantallas de hasta 640px el navbar pasa a varias filas centradas y se oculta el indicador de sesion. */
@media (max-width: 640px) {
  .navbar-container {
    flex-wrap: wrap;
    justify-content: center;
  }
  .status-indicator {
    display: none;
  }
}
</style>
