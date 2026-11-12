<script setup lang="ts">
// =====================================================================
// [VISTA ADMIN] Panel de administracion
// Lo que se muestra depende del rol (ver utils/permisos.ts); la seguridad
// real la valida el backend en cada endpoint.
// =====================================================================
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { AlertCircle, CheckCircle2, History, Info, LogOut, MonitorX, Plus, Sparkles } from 'lucide-vue-next';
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
        <h1 class="dashboard-title">Panel de Administracion</h1>
        <p class="dashboard-subtitle">
          {{ auth.admin?.nombre }} · <strong>{{ auth.admin ? NOMBRE_ROL[auth.admin.rol] : '' }}</strong>
        </p>
      </div>

      <div class="actions-group">
        <!-- [BOTON CERRAR TODAS LAS SESIONES] -->
        <button type="button" class="btn btn-secondary btn-sm" @click="salirDeTodo">
          <MonitorX :size="15" />
          <span>Cerrar en todos los dispositivos</span>
        </button>
        <!-- [BOTON CERRAR SESION] -->
        <button type="button" class="btn btn-secondary btn-sm" @click="salir">
          <LogOut :size="15" />
          <span>Cerrar sesion</span>
        </button>
      </div>
    </div>

    <!-- [METRICAS] tarjetas de resumen -->
    <div class="metrics-grid">
      <div class="card metric-card">
        <div class="metric-icon metric-indigo"><Sparkles :size="20" /></div>
        <div>
          <span class="metric-label">Total Encuestas</span>
          <span class="metric-value">{{ admin.encuestas.length }}</span>
        </div>
      </div>
      <div class="card metric-card">
        <div class="metric-icon metric-emerald"><CheckCircle2 :size="20" /></div>
        <div>
          <span class="metric-label">Encuestas Activas</span>
          <span class="metric-value">{{ admin.totalActivas }}</span>
        </div>
      </div>
      <div v-if="puedeVerAuditoria" class="card metric-card">
        <div class="metric-icon metric-purple"><History :size="20" /></div>
        <div>
          <span class="metric-label">Registros Auditoria</span>
          <span class="metric-value">{{ admin.auditoria.length }}</span>
        </div>
      </div>
    </div>

    <!-- [MENSAJE ERROR] errores del panel -->
    <div v-if="admin.error" class="alert alert-danger" role="alert">
      <AlertCircle :size="18" />
      <span>{{ admin.error }}</span>
    </div>

    <!-- [MENSAJE AVISO] avisos (encuesta publicada, conflicto de version...) -->
    <div v-if="admin.aviso" class="alert alert-success" role="status">
      <Info :size="18" />
      <span>{{ admin.aviso }}</span>
      <button type="button" class="btn btn-secondary btn-sm aviso-cerrar" @click="admin.aviso = null">Entendido</button>
    </div>

    <!-- [BOTON CREAR ENCUESTA] muestra/oculta el formulario (solo roles con permiso) -->
    <div v-if="auth.puede('encuestas:crear')" class="action-bar">
      <button type="button" class="btn btn-primary" @click="mostrarFormulario = !mostrarFormulario">
        <Plus :size="17" />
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
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.dashboard-title {
  font-size: 1.85rem;
  margin-bottom: 4px;
}

.dashboard-subtitle {
  color: var(--text-muted);
  font-size: 0.9375rem;
  margin: 0;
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
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
}

.metric-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metric-indigo {
  background-color: var(--primary-light);
  color: var(--primary);
}

.metric-emerald {
  background-color: var(--success-light);
  color: var(--success);
}

.metric-purple {
  background-color: #faf5ff;
  color: #9333ea;
}

.metric-label {
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  display: block;
}

.metric-value {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-main);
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
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 2px;
  overflow-x: auto;
}

.tab-btn {
  background: transparent;
  border: none;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--text-muted);
  padding: 10px 18px;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  color: var(--text-main);
}

.tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}
</style>
