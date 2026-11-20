<script setup lang="ts">
// =====================================================================
// [VISTA ADMIN] Panel de administracion
// QUE HACE: pantalla privada donde el administrador ve metricas, crea
//   encuestas, abre/cierra/elimina encuestas, mira resultados y (solo
//   auditor/superadmin) revisa la bitacora de auditoria.
// COMO FUNCIONA:
//   1. Al montarse llama admin.cargarEncuestas() (tienda src/stores/admin.ts,
//      que usa apiAdmin.listarEncuestas -> GET /api/admin/encuestas).
//   2. Lo que se muestra depende del rol: auth.puede('permiso') (ver
//      src/utils/permisos.ts). La seguridad real la valida el backend.
//   3. Estados: la tabla de encuestas muestra [CARGANDO] / [ESTADO VACIO] /
//      lista (dentro de TablaEncuestas.vue); los errores del panel salen en
//      [MENSAJE ERROR] (admin.error) y los avisos en [MENSAJE AVISO] (admin.aviso).
//   4. Las pestanas Encuestas / Auditoria cambian el componente hijo que se
//      pinta; la auditoria se carga la primera vez que se abre su pestana.
// QUIEN LO USA: ruta /admin (name 'Admin') en src/router/index.ts, protegida
//   con meta requiereAuth + permiso 'encuestas:leer'. Se pinta dentro de
//   src/layouts/MainLayout.vue (via App.vue).
// HIJOS: FormularioEncuesta, ResultadosEncuesta, TablaEncuestas, TablaAuditoria.
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca <!-- [BOTON X] --> en la plantilla
//     (por ejemplo [BOTON CREAR ENCUESTA], [BOTON CERRAR SESION]).
//   - Para agregar una pestana nueva -> ver GUIA-DE-CAMBIOS.md (receta
//     "Agregar una pestana al panel admin"): tipo Pestana + boton en [PESTANAS]
//     + componente hijo con v-if al final de la plantilla.
//   - Para agregar un campo nuevo -> plantilla aqui + tipo en src/types/api.ts +
//     accion en src/stores/admin.ts + backend (schemas/index.ts, repositorio, migracion).
//   - Para cambiar colores/espaciado -> bloque /* [ESTILOS] */ abajo o variables en src/style.css.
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

/** [PESTANAS] tipo Pestana: ids posibles de pestana. SI QUIERES CAMBIAR: agrega aqui el id nuevo (ej. 'usuarios') y luego su boton en la plantilla. */
type Pestana = 'encuestas' | 'auditoria';

/** [AUTENTICACION] auth: tienda de sesion (admin conectado, rol, auth.puede(permiso), logout). Ver src/stores/auth.ts. */
const auth = useAuthStore();
/** [TIENDA PINIA] admin: encuestas, resultados, auditoria, error y aviso del panel. Ver src/stores/admin.ts. */
const admin = useAdminStore();
/** [RUTAS] router: se usa para mandar al login al cerrar sesion. */
const router = useRouter();

/** [PESTANAS] pestanaActiva: cual pestana se ve ahora ('encuestas' por defecto). COMO FUNCIONA: la plantilla muestra TablaEncuestas o TablaAuditoria segun este valor. SI QUIERES CAMBIAR: cambia el valor inicial para abrir otra pestana primero. */
const pestanaActiva = ref<Pestana>('encuestas');
/** [FORMULARIO ENCUESTA] mostrarFormulario: true = se ve el formulario de crear encuesta. COMO FUNCIONA: lo alterna [BOTON CREAR ENCUESTA] y se pone en false cuando crear() tiene exito. */
const mostrarFormulario = ref(false);
/** [ROLES Y PERMISOS] puedeVerAuditoria: true si el rol tiene 'auditoria:leer' (auditor y superadmin). COMO FUNCIONA: oculta la metrica, la pestana y la tabla de auditoria. SI QUIERES CAMBIAR: el permiso se define en src/utils/permisos.ts (y debe coincidir con backend/src/domain/permisos.ts). */
const puedeVerAuditoria = computed(() => auth.puede('auditoria:leer'));

/**
 * [BOTON PUBLICAR ENCUESTA] crear: recibe el evento "crear" que emite FormularioEncuesta.
 * COMO FUNCIONA: llama admin.crear(datos) (POST /api/admin/encuestas); si sale bien oculta el formulario.
 *   Si falla, admin.error muestra el mensaje en [MENSAJE ERROR] y el formulario queda abierto.
 * SI QUIERES CAMBIAR: que hacer despues de publicar -> edita la linea del if; el aviso "publicada" lo pone la tienda.
 */
const crear = async (datos: NuevaEncuesta): Promise<void> => {
  if (await admin.crear(datos)) mostrarFormulario.value = false;
};

/**
 * [PESTANAS] abrirPestana: cambia la pestana activa.
 * COMO FUNCIONA: guarda la pestana; si es 'auditoria' y aun no se habia cargado (estado 'inactivo')
 *   dispara admin.cargarAuditoria() (GET /api/admin/auditoria).
 * SI QUIERES CAMBIAR: para cargar datos de una pestana nueva al abrirla, agrega otra condicion aqui.
 */
const abrirPestana = (p: Pestana): void => {
  pestanaActiva.value = p;
  if (p === 'auditoria' && admin.estadoAuditoria === 'inactivo') void admin.cargarAuditoria();
};

/**
 * [BOTON CERRAR SESION] salir: cierra la sesion de este dispositivo.
 * COMO FUNCIONA: auth.logout() (POST /api/auth/logout) -> admin.reiniciar() borra los datos del panel
 *   -> redirige a la ruta 'AdminLogin'.
 */
const salir = async (): Promise<void> => {
  await auth.logout();
  admin.reiniciar();
  await router.push({ name: 'AdminLogin' });
};

/**
 * [BOTON CERRAR TODAS LAS SESIONES] salirDeTodo: cierra la sesion en TODOS los dispositivos.
 * COMO FUNCIONA: pide confirmacion con confirm(); si acepta, auth.logoutTodas() (POST /api/auth/logout-todas)
 *   -> admin.reiniciar() -> redirige a 'AdminLogin'.
 * SI QUIERES CAMBIAR: el texto de la confirmacion esta en el confirm() de esta funcion.
 */
const salirDeTodo = async (): Promise<void> => {
  if (!confirm('¿Cerrar la sesion en TODOS los dispositivos donde entraste?')) return;
  await auth.logoutTodas();
  admin.reiniciar();
  await router.push({ name: 'AdminLogin' });
};

/** [BASE DE DATOS] onMounted: al abrir /admin se cargan las encuestas del admin (o todas si su rol tiene 'encuestas:todas'). */
onMounted(() => admin.cargarEncuestas());
</script>

<template>
  <div class="dashboard">
    <!-- [ENCABEZADO VISTA] titulo + usuario + botones de sesion.
         Para cambiar el titulo "Panel de Administracion" edita el <h1> de abajo;
         el titulo de la pestana del navegador se cambia en src/router/index.ts (meta.titulo). -->
    <div class="admin-topbar">
      <div>
        <h1 class="dashboard-title">Panel de Administracion</h1>
        <p class="dashboard-subtitle">
          {{ auth.admin?.nombre }} · <strong>{{ auth.admin ? NOMBRE_ROL[auth.admin.rol] : '' }}</strong>
        </p>
      </div>

      <div class="actions-group">
        <!-- [BOTON CERRAR TODAS LAS SESIONES] al hacer clic llama salirDeTodo() (pide confirmacion y cierra todas las sesiones).
             Para cambiar el texto edita el <span> de este boton. -->
        <button type="button" class="btn btn-secondary btn-sm" @click="salirDeTodo">
          <MonitorX :size="15" />
          <span>Cerrar en todos los dispositivos</span>
        </button>
        <!-- [BOTON CERRAR SESION] al hacer clic llama salir() (cierra la sesion de este dispositivo). -->
        <button type="button" class="btn btn-secondary btn-sm" @click="salir">
          <LogOut :size="15" />
          <span>Cerrar sesion</span>
        </button>
      </div>
    </div>

    <!-- [METRICAS] tarjetas de resumen (total, activas y, si el rol puede, registros de auditoria).
         Los numeros salen de admin.encuestas.length, admin.totalActivas y admin.auditoria.length (src/stores/admin.ts).
         Para agregar una tarjeta nueva copia un bloque <div class="card metric-card"> y cambia icono/etiqueta/valor. -->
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

    <!-- [MENSAJE ERROR] errores del panel (admin.error). Aparece cuando falla cualquier accion de la tienda admin
         (cargar, crear, eliminar, resultados, auditoria). El texto lo arma mensajeError() en src/services/http.ts. -->
    <div v-if="admin.error" class="alert alert-danger" role="alert">
      <AlertCircle :size="18" />
      <span>{{ admin.error }}</span>
    </div>

    <!-- [MENSAJE AVISO] avisos informativos (admin.aviso): encuesta publicada, o conflicto de version (409 CONFLICTO_VERSION).
         El boton "Entendido" lo limpia (admin.aviso = null). Los textos se definen en src/stores/admin.ts. -->
    <div v-if="admin.aviso" class="alert alert-success" role="status">
      <Info :size="18" />
      <span>{{ admin.aviso }}</span>
      <!-- [BOTON ENTENDIDO] cierra el aviso poniendo admin.aviso = null -->
      <button type="button" class="btn btn-secondary btn-sm aviso-cerrar" @click="admin.aviso = null">Entendido</button>
    </div>

    <!-- [BOTON CREAR ENCUESTA] al hacer clic alterna mostrarFormulario (muestra/oculta el formulario). Solo se ve si el rol
         tiene 'encuestas:crear'. Para cambiar el texto edita los dos textos del <span> ("Ocultar Formulario" / "Crear Nueva Encuesta"). -->
    <div v-if="auth.puede('encuestas:crear')" class="action-bar">
      <button type="button" class="btn btn-primary" @click="mostrarFormulario = !mostrarFormulario">
        <Plus :size="17" />
        <span>{{ mostrarFormulario ? 'Ocultar Formulario' : 'Crear Nueva Encuesta' }}</span>
      </button>
    </div>

    <!-- [FORMULARIO ENCUESTA] componente src/components/FormularioEncuesta.vue; su evento "crear" llama a crear() de este archivo. -->
    <FormularioEncuesta v-if="mostrarFormulario" @crear="crear" />

    <!-- [RESULTADOS] barras de votos de la encuesta seleccionada con [BOTON RESULTADOS] (admin.resultadosActuales).
         Su evento "cerrar" ([BOTON CERRAR RESULTADOS]) llama admin.cerrarResultados(). Componente: src/components/ResultadosEncuesta.vue -->
    <ResultadosEncuesta
      v-if="admin.resultadosActuales"
      :resultados="admin.resultadosActuales"
      @cerrar="admin.cerrarResultados()"
    />

    <!-- [PESTANAS] Encuestas / Auditoria. Cada boton llama abrirPestana('<id>'); la clase "active" marca la pestana actual.
         Para agregar una pestana nueva copia uno de los dos botones (ver GUIA-DE-CAMBIOS.md). -->
    <div class="tabs-nav" role="tablist">
      <!-- [BOTON PESTANA ENCUESTAS] al hacer clic llama abrirPestana('encuestas'); el numero es la cantidad de encuestas -->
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
      <!-- [BOTON PESTANA AUDITORIA] al hacer clic llama abrirPestana('auditoria') (carga la bitacora la primera vez); solo si puedeVerAuditoria -->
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

    <!-- [TABLA ENCUESTAS] contenido de la pestana "Gestion de Encuestas" (src/components/TablaEncuestas.vue; lee Pinia directo) -->
    <TablaEncuestas v-if="pestanaActiva === 'encuestas'" />

    <!-- [TABLA AUDITORIA] contenido de la pestana "Auditoria de Seguridad" (src/components/TablaAuditoria.vue). Doble proteccion: pestana activa Y permiso. -->
    <TablaAuditoria v-if="pestanaActiva === 'auditoria' && puedeVerAuditoria" />
  </div>
</template>

<style scoped>
/* [ESTILOS] [VISTA ADMIN] contenedor general del panel (columna con separacion de 24px) y barra superior
   (titulo + usuario a la izquierda, botones de sesion a la derecha). */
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

/* [ESTILOS] [METRICAS] rejilla de tarjetas de resumen: .metrics-grid (columnas automaticas), .metric-card (tarjeta),
   .metric-icon + .metric-indigo/.metric-emerald/.metric-purple (cuadro de color del icono), .metric-label y .metric-value
   (etiqueta y numero). Tambien .action-bar (fila del boton Crear) y .aviso-cerrar (boton "Entendido" a la derecha del aviso). */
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

/* [ESTILOS] [PESTANAS] barra de pestanas: .tabs-nav (linea inferior, scroll horizontal en pantallas chicas) y
   .tab-btn (cada pestana; .active = subrayado y color primario). Colores en variables de src/style.css. */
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
