<script setup>
import { ref, onMounted, computed } from 'vue'
import FormularioEncuesta from '../components/FormularioEncuesta.vue'
import ResultadosEncuesta from '../components/ResultadosEncuesta.vue'
import {
  loginAdmin, guardarToken, leerToken, borrarToken, mensajeError,
  getEncuestasAdmin, crearEncuesta, cambiarEstado, eliminarEncuesta,
  getResultados, getAuditoria,
} from '../services/api.js'
import {
  Lock, LogOut, Plus, ShieldCheck, BarChart3, Trash2,
  ToggleLeft, ToggleRight, History, CheckCircle2,
  AlertCircle, KeyRound, Sparkles
} from 'lucide-vue-next'

const entrado = ref(false)
const clave = ref('')
const cargando = ref(false)
const error = ref('')

const encuestas = ref([])
const resultados = ref(null)
const auditoria = ref([])
const pestanaActiva = ref('encuestas') // 'encuestas' o 'auditoria'
const mostrarFormulario = ref(false)

const encuestasActivasCount = computed(() => encuestas.value.filter(e => e.activa).length)

async function entrar(){
  error.value = ''
  cargando.value = true
  try{
    const { token } = await loginAdmin(clave.value)
    guardarToken(token)
    entrado.value = true
    clave.value = ''
    await cargarTodo()
  }catch(e){
    error.value = mensajeError(e)
  }finally{
    cargando.value = false
  }
}

function salir(){
  borrarToken()
  entrado.value = false
  resultados.value = null
}

async function cargarTodo(){
  try{
    encuestas.value = await getEncuestasAdmin()
    auditoria.value = await getAuditoria()
  }catch(e){
    error.value = mensajeError(e)
    if(e?.response?.status === 401) salir()
  }
}

async function crear(datos){
  error.value = ''
  try{
    await crearEncuesta(datos)
    mostrarFormulario.value = false
    await cargarTodo()
  }catch(e){
    error.value = mensajeError(e)
  }
}

async function alternar(encuesta){
  error.value = ''
  try{
    await cambiarEstado(encuesta.id, !encuesta.activa)
    await cargarTodo()
  }catch(e){
    error.value = mensajeError(e)
  }
}

async function borrar(encuesta){
  if(!confirm(`¿Estás seguro de eliminar la encuesta "${encuesta.titulo}" y todos sus votos?`)) return
  error.value = ''
  try{
    await eliminarEncuesta(encuesta.id)
    if(resultados.value?.id === encuesta.id) {
      resultados.value = null
    }
    await cargarTodo()
  }catch(e){
    error.value = mensajeError(e)
  }
}

async function verResultados(encuesta){
  error.value = ''
  try{
    resultados.value = await getResultados(encuesta.id)
    // Desplazar suavemente a los resultados
    window.scrollTo({ top: 300, behavior: 'smooth' })
  }catch(e){
    error.value = mensajeError(e)
  }
}

function formatearFecha(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  return d.toLocaleString('es-ES', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  })
}

onMounted(async () => {
  if(leerToken()){
    entrado.value = true
    await cargarTodo()
  }
})
</script>

<template>
  <div class="admin-view">
    <!-- PANTALLA DE LOGIN -->
    <div v-if="!entrado" class="login-wrapper">
      <div class="card login-card">
        <div class="login-icon">
          <Lock :size="28" />
        </div>
        <h2 class="login-title">Acceso de Administrador</h2>
        <p class="login-subtitle">Ingresa la clave de administración para gestionar encuestas y auditoría.</p>

        <form @submit.prevent="entrar" class="login-form">
          <div class="input-group">
            <label class="input-label">Clave de Seguridad</label>
            <div class="input-with-icon">
              <KeyRound :size="17" class="icon-inside" />
              <input
                type="password"
                v-model="clave"
                placeholder="Ingresa tu clave de admin"
                class="input-text input-pl"
                required
              />
            </div>
          </div>

          <div v-if="error" class="alert alert-danger">
            <AlertCircle :size="16" />
            <span>{{ error }}</span>
          </div>

          <button type="submit" class="btn btn-primary btn-block" :disabled="cargando">
            <span>{{ cargando ? 'Verificando...' : 'Iniciar Sesión' }}</span>
          </button>

          <p class="hint-text">
            Clave predeterminada: <code>admin1234</code>
          </p>
        </form>
      </div>
    </div>

    <!-- PANEL DE ADMINISTRACION -->
    <div v-else class="dashboard">
      <!-- Top Bar del Admin -->
      <div class="admin-topbar">
        <div>
          <h1 class="dashboard-title">Panel de Administración</h1>
          <p class="dashboard-subtitle">Control de encuestas, resultados y registro de auditoría en PostgreSQL.</p>
        </div>

        <button type="button" @click="salir" class="btn btn-secondary btn-sm">
          <LogOut :size="15" />
          <span>Cerrar sesión</span>
        </button>
      </div>

      <!-- Métricas / Estadísticas rápidas -->
      <div class="metrics-grid">
        <div class="card metric-card">
          <div class="metric-icon metric-indigo">
            <Sparkles :size="20" />
          </div>
          <div>
            <span class="metric-label">Total Encuestas</span>
            <span class="metric-value">{{ encuestas.length }}</span>
          </div>
        </div>

        <div class="card metric-card">
          <div class="metric-icon metric-emerald">
            <CheckCircle2 :size="20" />
          </div>
          <div>
            <span class="metric-label">Encuestas Activas</span>
            <span class="metric-value">{{ encuestasActivasCount }}</span>
          </div>
        </div>

        <div class="card metric-card">
          <div class="metric-icon metric-purple">
            <History :size="20" />
          </div>
          <div>
            <span class="metric-label">Registros Auditoría</span>
            <span class="metric-value">{{ auditoria.length }}</span>
          </div>
        </div>
      </div>

      <!-- Alertas -->
      <div v-if="error" class="alert alert-danger">
        <AlertCircle :size="18" />
        <span>{{ error }}</span>
      </div>

      <!-- Botón para mostrar/ocultar formulario de creación -->
      <div class="action-bar">
        <button
          type="button"
          class="btn btn-primary"
          @click="mostrarFormulario = !mostrarFormulario"
        >
          <Plus :size="17" />
          <span>{{ mostrarFormulario ? 'Ocultar Formulario' : 'Crear Nueva Encuesta' }}</span>
        </button>
      </div>

      <!-- Formulario para crear -->
      <FormularioEncuesta v-if="mostrarFormulario" @crear="crear" />

      <!-- Resultados seleccionados -->
      <ResultadosEncuesta v-if="resultados" :resultados="resultados" />

      <!-- Pestañas de Vista -->
      <div class="tabs-nav">
        <button
          class="tab-btn"
          :class="{ active: pestanaActiva === 'encuestas' }"
          @click="pestanaActiva = 'encuestas'"
        >
          <span>Gestión de Encuestas</span>
          <span class="badge badge-muted">{{ encuestas.length }}</span>
        </button>
        <button
          class="tab-btn"
          :class="{ active: pestanaActiva === 'auditoria' }"
          @click="pestanaActiva = 'auditoria'"
        >
          <span>Auditoría de Seguridad</span>
          <span class="badge badge-muted">{{ auditoria.length }}</span>
        </button>
      </div>

      <!-- TAB 1: TABLA DE ENCUESTAS -->
      <div v-if="pestanaActiva === 'encuestas'" class="table-container">
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Estado</th>
              <th>Preguntas</th>
              <th style="text-align: right;">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="encuestas.length === 0">
              <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 32px;">
                No hay encuestas creadas aún. Crea la primera con el botón de arriba.
              </td>
            </tr>
            <tr v-for="encuesta in encuestas" :key="encuesta.id">
              <td>
                <div class="encuesta-cell">
                  <strong>{{ encuesta.titulo }}</strong>
                  <span class="encuesta-desc-mini" v-if="encuesta.descripcion">{{ encuesta.descripcion }}</span>
                </div>
              </td>
              <td>
                <span :class="['badge', encuesta.activa ? 'badge-success' : 'badge-muted']">
                  <span class="dot" v-if="encuesta.activa"></span>
                  {{ encuesta.activa ? 'Activa' : 'Cerrada' }}
                </span>
              </td>
              <td>
                <span class="badge badge-muted">{{ encuesta.preguntas.length }} preguntas</span>
              </td>
              <td>
                <div class="actions-group">
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    @click="verResultados(encuesta)"
                    title="Ver estadísticas y conteo"
                  >
                    <BarChart3 :size="15" />
                    <span>Resultados</span>
                  </button>

                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    @click="alternar(encuesta)"
                    :title="encuesta.activa ? 'Cerrar encuesta' : 'Reabrir encuesta'"
                  >
                    <component :is="encuesta.activa ? ToggleRight : ToggleLeft" :size="15" />
                    <span>{{ encuesta.activa ? 'Cerrar' : 'Abrir' }}</span>
                  </button>

                  <button
                    type="button"
                    class="btn btn-danger btn-sm"
                    @click="borrar(encuesta)"
                    title="Eliminar encuesta permanentemente"
                  >
                    <Trash2 :size="15" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- TAB 2: TABLA DE AUDITORIA -->
      <div v-if="pestanaActiva === 'auditoria'" class="table-container">
        <table>
          <thead>
            <tr>
              <th>Fecha y Hora</th>
              <th>Acción</th>
              <th>Actor</th>
              <th>Resultado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="auditoria.length === 0">
              <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 32px;">
                No hay registros de auditoría aún.
              </td>
            </tr>
            <tr v-for="reg in auditoria" :key="reg.id">
              <td style="font-size: 0.8125rem; color: var(--text-muted);">
                {{ formatearFecha(reg.created_at) }}
              </td>
              <td>
                <span class="badge badge-primary">{{ reg.accion }}</span>
              </td>
              <td>
                <span class="actor-tag">{{ reg.actor }}</span>
              </td>
              <td>
                <span :class="['badge', reg.resultado === 'ok' ? 'badge-success' : 'badge-danger']">
                  {{ reg.resultado }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Login */
.login-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 55vh;
}

.login-card {
  width: 100%;
  max-width: 420px;
  text-align: center;
  padding: 36px 28px;
}

.login-icon {
  width: 54px;
  height: 54px;
  background-color: var(--primary-light);
  color: var(--primary);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px auto;
}

.login-title {
  font-size: 1.45rem;
  margin-bottom: 6px;
}

.login-subtitle {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin-bottom: 24px;
  line-height: 1.5;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.input-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-main);
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.icon-inside {
  position: absolute;
  left: 12px;
  color: var(--text-light);
  pointer-events: none;
}

.input-pl {
  padding-left: 38px !important;
}

.btn-block {
  width: 100%;
  padding: 11px;
  font-size: 0.9375rem;
}

.hint-text {
  font-size: 0.78rem;
  color: var(--text-light);
  text-align: center;
  margin: 4px 0 0 0;
}

.hint-text code {
  background-color: #f1f5f9;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  color: var(--primary);
  font-weight: 600;
}

/* Dashboard */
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

/* Métricas */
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

/* Pestañas */
.tabs-nav {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 2px;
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
  transition: all 0.2s ease;
}

.tab-btn:hover {
  color: var(--text-main);
}

.tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

/* Celdas tabla */
.encuesta-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.encuesta-desc-mini {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.actions-group {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.actor-tag {
  font-weight: 600;
  color: var(--text-main);
  font-size: 0.875rem;
}
</style>
