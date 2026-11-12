<script setup>
import { ref, onMounted } from 'vue'
import { getEncuestas, mensajeError } from '../services/api.js'
import { Vote, ArrowRight, HelpCircle, Calendar, ShieldCheck, AlertCircle } from 'lucide-vue-next'

const encuestas = ref([])
const cargando = ref(true)
const error = ref('')

async function cargarEncuestas(){
  try{
    encuestas.value = await getEncuestas()
  }catch(e){
    error.value = mensajeError(e)
  }finally{
    cargando.value = false
  }
}

function formatearFecha(isoString){
  if (!isoString) return ''
  const d = new Date(isoString)
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(cargarEncuestas)
</script>

<template>
  <div class="encuestas-view">
    <!-- Hero Header -->
    <div class="hero-section">
      <div class="hero-badge">
        <ShieldCheck :size="15" />
        <span>Votación Verificada Anti-Fraude</span>
      </div>
      <h1 class="hero-title">Encuestas Disponibles</h1>
      <p class="hero-subtitle">
        Participa de manera segura y transparente. El sistema garantiza exactamente un voto por participante y audita cada acción.
      </p>
    </div>

    <!-- Estado: Cargando -->
    <div v-if="cargando" class="state-container">
      <div class="spinner"></div>
      <p class="state-text">Consultando base de datos PostgreSQL...</p>
    </div>

    <!-- Estado: Error -->
    <div v-else-if="error" class="alert alert-danger">
      <AlertCircle :size="18" />
      <span>{{ error }}</span>
    </div>

    <!-- Estado: Vacio -->
    <div v-else-if="encuestas.length === 0" class="empty-state card">
      <div class="empty-icon">
        <Vote :size="36" />
      </div>
      <h3>No hay encuestas activas</h3>
      <p>Actualmente no hay ninguna votación abierta. Si eres administrador, puedes crear una desde el panel de gestión.</p>
      <RouterLink to="/admin" class="btn btn-primary">
        Ir al Panel de Admin
      </RouterLink>
    </div>

    <!-- Grid de Encuestas -->
    <div v-else class="encuestas-grid">
      <div
        v-for="encuesta in encuestas"
        :key="encuesta.id"
        class="card card-hover encuesta-card"
      >
        <div class="card-header">
          <span class="badge badge-success">
            <span class="dot"></span>
            Activa
          </span>
          <span class="fecha-badge" v-if="encuesta.created_at">
            <Calendar :size="13" />
            {{ formatearFecha(encuesta.created_at) }}
          </span>
        </div>

        <div class="card-body">
          <h2 class="encuesta-titulo">{{ encuesta.titulo }}</h2>
          <p class="encuesta-desc">{{ encuesta.descripcion || 'Sin descripción adicional.' }}</p>
        </div>

        <div class="card-footer">
          <div class="preguntas-count">
            <HelpCircle :size="16" />
            <span>{{ encuesta.preguntas.length }} {{ encuesta.preguntas.length === 1 ? 'pregunta' : 'preguntas' }}</span>
          </div>

          <RouterLink :to="`/votar/${encuesta.id}`" class="btn btn-primary btn-sm">
            <span>Votar ahora</span>
            <ArrowRight :size="15" />
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.encuestas-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Hero Section */
.hero-section {
  text-align: center;
  max-width: 650px;
  margin: 0 auto 12px auto;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--primary);
  background: var(--primary-light);
  border: 1px solid var(--primary-border);
  padding: 4px 12px;
  border-radius: var(--radius-full);
  margin-bottom: 12px;
}

.hero-title {
  font-size: 2.25rem;
  margin-bottom: 8px;
}

.hero-subtitle {
  color: var(--text-muted);
  font-size: 1rem;
  line-height: 1.6;
}

/* Spinner & Estados */
.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 16px;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid #e2e8f0;
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.state-text {
  color: var(--text-muted);
  font-size: 0.9375rem;
}

/* Estado Vacío */
.empty-state {
  text-align: center;
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  width: 64px;
  height: 64px;
  border-radius: var(--radius-lg);
  background: #f1f5f9;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.empty-state h3 {
  margin: 0;
  font-size: 1.25rem;
}

.empty-state p {
  color: var(--text-muted);
  max-width: 440px;
  margin: 0 0 8px 0;
}

/* Grid de Encuestas */
.encuestas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 20px;
}

.encuesta-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.fecha-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.75rem;
  color: var(--text-light);
  font-weight: 500;
}

.card-body {
  flex: 1;
  margin-bottom: 20px;
}

.encuesta-titulo {
  font-size: 1.2rem;
  margin-bottom: 8px;
  color: var(--text-main);
  line-height: 1.35;
}

.encuesta-desc {
  color: var(--text-muted);
  font-size: 0.875rem;
  line-height: 1.5;
  margin: 0;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid #f1f5f9;
}

.preguntas-count {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  color: var(--text-muted);
  font-weight: 600;
}
</style>
