<script setup lang="ts">
// =====================================================================
// [ENCABEZADO] [MENU NAVEGACION] [PIE DE PAGINA] Layout general
// =====================================================================
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import OcticonIcon, { type NombreIcono } from '../components/OcticonIcon.vue';
import Wordmark from '../components/Wordmark.vue';
import { useAuthStore } from '../stores/auth';
import { NOMBRE_ROL } from '../utils/permisos';

interface Enlace {
  nombre: string;
  ruta: string;
  icono: NombreIcono;
}

const auth = useAuthStore();
const route = useRoute();

// [MENU NAVEGACION] enlaces del menu superior
const enlaces: Enlace[] = [
  { nombre: 'Encuestas', ruta: '/', icono: 'checklist' },
  { nombre: 'Panel de Admin', ruta: '/admin', icono: 'lock' },
];

const sesionTexto = computed(() =>
  auth.admin ? `${auth.admin.nombre} · ${NOMBRE_ROL[auth.admin.rol]}` : 'Conexion segura',
);

// [MENU MOVIL] se cierra al navegar
const menuAbierto = ref(false);
watch(
  () => route.fullPath,
  () => {
    menuAbierto.value = false;
  },
);
</script>

<template>
  <div class="layout-wrapper">
    <!-- [ENCABEZADO] barra superior -->
    <header class="navbar">
      <div class="navbar-container">
        <!-- [ENCABEZADO] logo / marca (vuelve al inicio) -->
        <RouterLink to="/" class="brand" aria-label="AntiFraud inicio">
          <Wordmark />
        </RouterLink>

        <!-- [MENU NAVEGACION] botones Encuestas / Panel de Admin -->
        <div class="nav-right">
          <nav class="nav-links" aria-label="Navegacion principal">
            <RouterLink
              v-for="enlace in enlaces"
              :key="enlace.ruta"
              :to="enlace.ruta"
              class="nav-item"
              active-class="activo"
              :exact-active-class="enlace.ruta === '/' ? 'activo' : ''"
            >
              <OcticonIcon :name="enlace.icono" :size="15" />
              <span>{{ enlace.nombre }}</span>
            </RouterLink>
          </nav>

          <!-- [ENCABEZADO] indicador de sesion: muestra el admin conectado y su rol -->
          <div class="status-indicator" :title="sesionTexto">
            <span class="pulse-dot"></span>
            <OcticonIcon :name="auth.autenticado ? 'person' : 'shield-check'" :size="13" />
            <span class="status-text">{{ sesionTexto }}</span>
          </div>
        </div>

        <!-- [MENU MOVIL] boton hamburguesa -->
        <button
          type="button"
          class="menu-toggle"
          :aria-label="menuAbierto ? 'Cerrar menu' : 'Abrir menu'"
          :aria-expanded="menuAbierto"
          aria-controls="menu-movil"
          @click="menuAbierto = !menuAbierto"
        >
          <OcticonIcon :name="menuAbierto ? 'x' : 'three-bars'" :size="18" />
        </button>
      </div>

      <!-- [MENU MOVIL] -->
      <div id="menu-movil" :class="['menu-movil', { abierto: menuAbierto }]" :aria-hidden="!menuAbierto">
        <nav aria-label="Navegacion movil">
          <RouterLink
            v-for="enlace in enlaces"
            :key="enlace.ruta"
            :to="enlace.ruta"
            class="menu-movil-item"
            :tabindex="menuAbierto ? 0 : -1"
          >
            {{ enlace.nombre }}
          </RouterLink>
          <div class="menu-movil-sesion">
            <span class="pulse-dot"></span>
            <span>{{ sesionTexto }}</span>
          </div>
        </nav>
      </div>
    </header>

    <!-- [CONTENIDO] aqui se pinta la vista de la ruta actual -->
    <main class="main-content">
      <div class="content-container">
        <slot />
      </div>
    </main>

    <!-- [PIE DE PAGINA] -->
    <footer class="footer">
      <div class="footer-container">
        <div class="footer-grid">
          <div>
            <RouterLink to="/" class="footer-brand" aria-label="AntiFraud inicio">
              <Wordmark size="lg" />
            </RouterLink>
            <p class="footer-by">
              by
              <a href="https://zynexlabs.tech" target="_blank" rel="noopener noreferrer">Zynex Labs</a>
            </p>
            <p class="footer-text">
              Sistema Anti-Fraude con Auditoria Criptografica
              <span>Huella de dispositivo · Tokens de un solo uso · Cadena SHA-256</span>
            </p>
          </div>

          <div>
            <div class="footer-col-title">Navegacion</div>
            <RouterLink v-for="enlace in enlaces" :key="enlace.ruta" :to="enlace.ruta" class="footer-link">
              {{ enlace.nombre }}
            </RouterLink>
          </div>
        </div>

        <div class="footer-bottom">ANTIFRAUD · ENCUESTAS Y AUDITORIA · SHA-256</div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* [ESTILOS] [ENCABEZADO] */
.layout-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
}

/* [ESTILOS] Navbar */
.navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: #ffffff;
  border-bottom: 1px solid var(--line);
}

.navbar-container {
  max-width: 1200px;
  height: 84px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  text-decoration: none;
}

.nav-right {
  display: none;
  align-items: center;
  gap: 36px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 32px;
}

.nav-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 15px;
  color: var(--muted);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: color 0.2s ease;
}

.nav-item:hover {
  color: var(--ink);
}

.nav-item.activo {
  color: var(--ink);
  border-bottom-color: var(--ink);
}

/* [ESTILOS] Status indicator */
.status-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  color: var(--label);
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ok);
  animation: pulse 2s ease-out infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.5);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(22, 163, 74, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(22, 163, 74, 0);
  }
}

/* [ESTILOS] Menu movil */
.menu-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: #ffffff;
  color: var(--ink);
  cursor: pointer;
}

.menu-movil {
  overflow: hidden;
  max-height: 0;
  opacity: 0;
  background: #ffffff;
  transition:
    max-height 0.3s ease,
    opacity 0.3s ease;
}

.menu-movil.abierto {
  max-height: 360px;
  opacity: 1;
  border-top: 1px solid var(--line);
}

.menu-movil-item {
  display: block;
  padding: 16px 20px;
  border-bottom: 1px solid var(--line);
  font-family: var(--font-display);
  font-size: 22px;
  letter-spacing: -0.02em;
  color: var(--ink);
  text-decoration: none;
}

.menu-movil-item:hover,
.menu-movil-item.router-link-exact-active {
  background: var(--surface);
}

.menu-movil-sesion {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--label);
}

/* [ESTILOS] Main */
.main-content {
  flex: 1;
  padding: 56px 20px;
}

.content-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* [ESTILOS] Footer */
.footer {
  border-top: 1px solid var(--line);
  padding: 64px 20px 32px;
  background: #ffffff;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  margin-bottom: 56px;
}

.footer-brand {
  display: inline-block;
  margin-bottom: 12px;
  text-decoration: none;
}

.footer-by {
  margin: 0 0 20px;
  font-family: var(--font-mono);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--label);
}

.footer-by a {
  color: var(--ink);
  text-decoration: none;
}

.footer-by a:hover {
  color: var(--blue);
}

.footer-text {
  max-width: 420px;
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  color: var(--muted);
}

.footer-text span {
  display: block;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--label);
  margin-top: 8px;
}

.footer-col-title {
  margin-bottom: 20px;
  font-family: var(--font-mono);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.25em;
  color: var(--label);
}

.footer-link {
  display: block;
  padding: 6px 0;
  font-size: 15px;
  color: var(--muted);
  text-decoration: none;
  transition: color 0.2s ease;
}

.footer-link:hover {
  color: var(--ink);
}

.footer-bottom {
  border-top: 1px solid var(--line);
  padding-top: 24px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--label);
}

@media (min-width: 768px) {
  .navbar-container {
    max-width: 1296px;
    padding: 0 48px;
  }
  .nav-right {
    display: flex;
  }
  .menu-toggle,
  .menu-movil {
    display: none;
  }
  .main-content {
    padding: 80px 48px;
  }
  .footer {
    padding: 64px 48px 32px;
  }
  .footer-grid {
    grid-template-columns: 2fr 1fr;
  }
}
</style>
