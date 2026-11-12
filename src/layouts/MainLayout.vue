<script setup lang="ts">
// =====================================================================
// [ENCABEZADO] [MENU NAVEGACION] [PIE DE PAGINA] Layout general
// =====================================================================
import { computed, type Component } from 'vue';
import { Lock, ShieldCheck, UserRound, Vote } from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth';
import { NOMBRE_ROL } from '../utils/permisos';

interface Enlace {
  nombre: string;
  ruta: string;
  icono: Component;
}

const auth = useAuthStore();

// [MENU NAVEGACION] enlaces del menu superior
const enlaces: Enlace[] = [
  { nombre: 'Encuestas', ruta: '/', icono: Vote },
  { nombre: 'Panel de Admin', ruta: '/admin', icono: Lock },
];

const sesionTexto = computed(() =>
  auth.admin ? `${auth.admin.nombre} · ${NOMBRE_ROL[auth.admin.rol]}` : 'Conexion segura',
);
</script>

<template>
  <div class="layout-wrapper">
    <!-- [ENCABEZADO] barra superior -->
    <header class="navbar">
      <div class="navbar-container">
        <!-- [ENCABEZADO] logo / marca (vuelve al inicio) -->
        <RouterLink to="/" class="brand">
          <div class="brand-icon">
            <ShieldCheck :size="22" stroke-width="2.5" />
          </div>
          <div class="brand-text">
            <span class="brand-title">AntiFraude</span>
            <span class="brand-subtitle">Voto Seguro</span>
          </div>
        </RouterLink>

        <!-- [MENU NAVEGACION] botones Encuestas / Panel de Admin -->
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

        <!-- [ENCABEZADO] indicador de sesion: muestra el admin conectado y su rol -->
        <div class="status-indicator" :title="sesionTexto">
          <span class="pulse-dot"></span>
          <UserRound v-if="auth.autenticado" :size="14" />
          <ShieldCheck v-else :size="14" />
          <span class="status-text">{{ sesionTexto }}</span>
        </div>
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
        <p class="footer-text">
          Sistema Anti-Fraude con Auditoria Criptografica •
          <span>Huella de dispositivo · Tokens de un solo uso · Cadena SHA-256</span>
        </p>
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
  background-color: var(--bg-page);
}

/* [ESTILOS] Navbar */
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

/* [ESTILOS] Brand */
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

/* [ESTILOS] Nav links */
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

/* [ESTILOS] Status indicator */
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

/* [ESTILOS] Main */
.main-content {
  flex: 1;
  padding: 32px 24px;
}

.content-container {
  max-width: 1000px;
  margin: 0 auto;
}

/* [ESTILOS] Footer */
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
