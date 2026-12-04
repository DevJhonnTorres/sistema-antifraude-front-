<script setup lang="ts">
// =====================================================================
// [VISTA ADMIN] Panel de administracion
// Lo que se muestra depende del rol (ver utils/permisos.ts); la seguridad
// real la valida el backend en cada endpoint.
// =====================================================================
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import OcticonIcon from '../components/OcticonIcon.vue';
import { vReveal } from '../directives/reveal';
import FormularioEncuesta from '../components/FormularioEncuesta.vue';
import ResultadosEncuesta from '../components/ResultadosEncuesta.vue';
import TablaAuditoria from '../components/TablaAuditoria.vue';
import TablaEncuestas from '../components/TablaEncuestas.vue';
import { useAdminStore } from '../stores/admin';
import { useAuthStore } from '../stores/auth';
import type { NuevaEncuesta } from '../types/api';
import { NOMBRE_ROL } from '../utils/permisos';

type Pestana = 'encuestas' | 'auditoria';

const auth = useAuthStore();
const admin = useAdminStore();
const router = useRouter();

const pestanaActiva = ref<Pestana>('encuestas');
const mostrarFormulario = ref(false);
const puedeVerAuditoria = computed(() => auth.puede('auditoria:leer'));

// [BOTON PUBLICAR ENCUESTA] lo emite el formulario
const crear = async (datos: NuevaEncuesta): Promise<void> => {
  if (await admin.crear(datos)) mostrarFormulario.value = false;
};

// [PESTANAS] al abrir auditoria por primera vez se carga
const abrirPestana = (p: Pestana): void => {
  pestanaActiva.value = p;
  if (p === 'auditoria' && admin.estadoAuditoria === 'inactivo') void admin.cargarAuditoria();
};

// [BOTON CERRAR SESION]
const salir = async (): Promise<void> => {
  await auth.logout();
  admin.reiniciar();
  await router.push({ name: 'AdminLogin' });
};

// [BOTON CERRAR TODAS LAS SESIONES] cierra la sesion en todos los dispositivos
const salirDeTodo = async (): Promise<void> => {
  if (!confirm('¿Cerrar la sesion en TODOS los dispositivos donde entraste?')) return;
  await auth.logoutTodas();
  admin.reiniciar();
  await router.push({ name: 'AdminLogin' });
};

onMounted(() => admin.cargarEncuestas());
</script>

<template>
  <div class="dashboard">
    <!-- [ENCABEZADO VISTA] titulo + usuario + botones de sesion -->
    <div class="admin-topbar">
      <div>
        <span class="eyebrow">02 —— Administracion</span>
        <h1 class="dashboard-title">Panel de <em>Administracion</em></h1>
        <p class="dashboard-subtitle">
          {{ auth.admin?.nombre }} · <strong>{{ auth.admin ? NOMBRE_ROL[auth.admin.rol] : '' }}</strong>
        </p>
      </div>

      <div class="actions-group">
        <!-- [BOTON CERRAR TODAS LAS SESIONES] -->
        <button type="button" class="btn btn-secondary btn-sm" @click="salirDeTodo">
          <OcticonIcon name="device-desktop" :size="14" />
          <span>Cerrar en todos los dispositivos</span>
        </button>
        <!-- [BOTON CERRAR SESION] -->
        <button type="button" class="btn btn-secondary btn-sm" @click="salir">
          <OcticonIcon name="sign-out" :size="14" />
          <span>Cerrar sesion</span>
        </button>
      </div>
    </div>

    <!-- [METRICAS] tarjetas de resumen -->
    <div class="metrics-grid">
      <div v-reveal class="card metric-card">
        <div class="metric-icon"><OcticonIcon name="checklist" :size="18" /></div>
        <div>
          <span class="metric-label">Total Encuestas</span>
          <span class="metric-value">{{ admin.encuestas.length }}</span>
        </div>
      </div>
      <div v-reveal class="card metric-card" style="--reveal-delay: 80ms">
        <div class="metric-icon metric-ok"><OcticonIcon name="check-circle" :size="18" /></div>
        <div>
          <span class="metric-label">Encuestas Activas</span>
          <span class="metric-value">{{ admin.totalActivas }}</span>
        </div>
      </div>
      <div v-if="puedeVerAuditoria" v-reveal class="card metric-card" style="--reveal-delay: 160ms">
        <div class="metric-icon"><OcticonIcon name="history" :size="18" /></div>
        <div>
          <span class="metric-label">Registros Auditoria</span>
          <span class="metric-value">{{ admin.auditoria.length }}</span>
        </div>
      </div>
    </div>

    <!-- [MENSAJE ERROR] errores del panel -->
    <div v-if="admin.error" class="alert alert-danger" role="alert">
      <OcticonIcon name="alert" :size="16" />
      <span>{{ admin.error }}</span>
    </div>

    <!-- [MENSAJE AVISO] avisos (encuesta publicada, conflicto de version...) -->
    <div v-if="admin.aviso" class="alert alert-success" role="status">
      <OcticonIcon name="info" :size="16" />
      <span>{{ admin.aviso }}</span>
      <button type="button" class="btn btn-secondary btn-sm aviso-cerrar" @click="admin.aviso = null">Entendido</button>
    </div>

    <!-- [BOTON CREAR ENCUESTA] muestra/oculta el formulario (solo roles con permiso) -->
    <div v-if="auth.puede('encuestas:crear')" class="action-bar">
      <button type="button" class="btn btn-primary" @click="mostrarFormulario = !mostrarFormulario">
        <OcticonIcon name="plus" :size="16" />
        <span>{{ mostrarFormulario ? 'Ocultar Formulario' : 'Crear Nueva Encuesta' }}</span>
      </button>
    </div>

    <!-- [FORMULARIO ENCUESTA] -->
    <FormularioEncuesta v-if="mostrarFormulario" @crear="crear" />

    <!-- [RESULTADOS] de la encuesta seleccionada -->
    <ResultadosEncuesta
      v-if="admin.resultadosActuales"
      :resultados="admin.resultadosActuales"
      @cerrar="admin.cerrarResultados()"
    />

    <!-- [PESTANAS] Encuestas / Auditoria -->
    <div class="tabs-nav" role="tablist">
      <button
        type="button"
        role="tab"
        class="tab-btn"
        :class="{ active: pestanaActiva === 'encuestas' }"
        @click="abrirPestana('encuestas')"
      >
        <span>Gestion de Encuestas</span>
        <span class="badge badge-muted">{{ admin.encuestas.length }}</span>
      </button>
      <button
        v-if="puedeVerAuditoria"
        type="button"
        role="tab"
        class="tab-btn"
        :class="{ active: pestanaActiva === 'auditoria' }"
        @click="abrirPestana('auditoria')"
      >
        <span>Auditoria de Seguridad</span>
        <span class="badge badge-muted">{{ admin.auditoria.length }}</span>
      </button>
    </div>

    <!-- [TABLA ENCUESTAS] -->
    <TablaEncuestas v-if="pestanaActiva === 'encuestas'" />

    <!-- [TABLA AUDITORIA] -->
    <TablaAuditoria v-if="pestanaActiva === 'auditoria' && puedeVerAuditoria" />
  </div>
</template>

<style scoped>
/* [ESTILOS] [VISTA ADMIN] */
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.admin-topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--line);
}

.dashboard-title {
  font-size: clamp(2rem, 4.5vw, 3rem);
  margin: 12px 0 8px;
}

.dashboard-subtitle {
  color: var(--muted);
  font-size: 0.9375rem;
  margin: 0;
}

.dashboard-subtitle strong {
  font-weight: 500;
  color: var(--ink);
}

.actions-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

/* [ESTILOS] [METRICAS] */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 16px;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
}

.metric-icon {
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metric-ok {
  color: var(--ok);
}

.metric-label {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--label);
  display: block;
}

.metric-value {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 500;
  letter-spacing: -0.04em;
  color: var(--ink);
  line-height: 1.1;
}

.action-bar {
  display: flex;
  justify-content: flex-start;
}

.aviso-cerrar {
  margin-left: auto;
}

/* [ESTILOS] [PESTANAS] */
.tabs-nav {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid var(--line);
  overflow-x: auto;
}

.tab-btn {
  background: transparent;
  border: none;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--muted);
  padding: 12px 18px;
  margin-bottom: -1px;
  border-bottom: 1px solid transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.tab-btn:hover {
  color: var(--ink);
}

.tab-btn.active {
  color: var(--ink);
  border-bottom-color: var(--ink);
}
</style>
