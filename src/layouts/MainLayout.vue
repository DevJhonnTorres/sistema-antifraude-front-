<script setup>
import { ShieldCheck, Vote, Lock, Server } from 'lucide-vue-next'

const enlaces = [
  { nombre: 'Encuestas', ruta: '/', icono: Vote },
  { nombre: 'Panel de Admin', ruta: '/admin', icono: Lock },
]
</script>

<template>
  <div class="layout-wrapper">
    <!-- Navbar moderna -->
    <header class="navbar">
      <div class="navbar-container">
        <!-- Logo / Marca -->
        <RouterLink to="/" class="brand">
          <div class="brand-icon">
            <ShieldCheck :size="22" stroke-width="2.5" />
          </div>
          <div class="brand-text">
            <span class="brand-title">AntiFraude</span>
            <span class="brand-subtitle">Voto Seguro</span>
          </div>
        </RouterLink>

        <!-- Navegación central -->
        <nav class="nav-links">
          <RouterLink
            v-for="enlace in enlaces"
            :key="enlace.ruta"
            :to="enlace.ruta"
            class="nav-item"
            active-class="activo"
          >
            <component :is="enlace.icono" :size="17" />
            <span>{{ enlace.nombre }}</span>
          </RouterLink>
        </nav>

        <!-- Indicador de estado local -->
        <div class="status-indicator">
          <span class="pulse-dot"></span>
          <Server :size="14" />
          <span class="status-text">PostgreSQL Local</span>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="main-content">
      <div class="content-container">
        <slot />
      </div>
    </main>

    <!-- Footer minimalista -->
    <footer class="footer">
      <div class="footer-container">
        <p class="footer-text">
          Sistema Anti-Fraude con Auditoría Criptográfica •
          <span>SHA-256 & Unique Constraints</span>
        </p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.layout-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-page);
}

/* Navbar */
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

/* Brand */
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

/* Nav links */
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

/* Status indicator */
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
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5); }
  70% { transform: scale(1); box-shadow: 0 0 0 5px rgba(16, 185, 129, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
}

/* Main */
.main-content {
  flex: 1;
  padding: 32px 24px;
}

.content-container {
  max-width: 1000px;
  margin: 0 auto;
}

/* Footer */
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
