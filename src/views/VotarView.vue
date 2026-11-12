<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getEncuesta, votar, mensajeError } from '../services/api.js'
import { getVotanteId } from '../services/votante.js'
import { ArrowLeft, CheckCircle2, ShieldCheck, AlertCircle, Send } from 'lucide-vue-next'

const props = defineProps({ id: { type: String, required: true } })

const encuesta = ref(null)
const cargando = ref(true)
const enviando = ref(false)
const error = ref('')
const enviado = ref(false)

const respuestas = reactive({})

async function cargarEncuesta(){
  try{
    encuesta.value = await getEncuesta(props.id)
  }catch(e){
    error.value = mensajeError(e)
  }finally{
    cargando.value = false
  }
}

async function enviarVoto(){
  error.value = ''
  enviando.value = true
  const lista = encuesta.value.preguntas.map((p) => ({ pregunta_id: p.id, opcion: respuestas[p.id] }))
  try{
    await votar(props.id, getVotanteId(), lista)
    enviado.value = true
  }catch(e){
    error.value = mensajeError(e)
  }finally{
    enviando.value = false
  }
}

onMounted(cargarEncuesta)
</script>

<template>
  <div class="votar-view">
    <!-- Boton Volver -->
    <div class="nav-back">
      <RouterLink to="/" class="btn btn-secondary btn-sm">
        <ArrowLeft :size="16" />
        <span>Volver a encuestas</span>
      </RouterLink>
    </div>

    <!-- Cargando -->
    <div v-if="cargando" class="state-container">
      <div class="spinner"></div>
      <p class="state-text">Cargando formulario de votación...</p>
    </div>

    <!-- Error al cargar -->
    <div v-else-if="error && !encuesta" class="alert alert-danger">
      <AlertCircle :size="18" />
      <span>{{ error }}</span>
    </div>

    <!-- Estado: Voto Exitoso -->
    <div v-else-if="enviado" class="card success-card">
      <div class="success-icon-wrapper">
        <CheckCircle2 :size="48" />
      </div>
      <h2>¡Voto Registrado con Éxito!</h2>
      <p class="success-desc">
        Tu voto para <strong>"{{ encuesta?.titulo }}"</strong> fue almacenado de manera segura en la base de datos PostgreSQL local.
      </p>

      <div class="security-note">
        <ShieldCheck :size="18" />
        <div>
          <strong>Protección Anti-Fraude Activa</strong>
          <p>Tu identificador de votante ya quedó asociado a esta encuesta. Si intentas votar de nuevo, la base de datos rechazará automáticamente el duplicado.</p>
        </div>
      </div>

      <RouterLink to="/" class="btn btn-primary">
        <ArrowLeft :size="16" />
        <span>Explorar más encuestas</span>
      </RouterLink>
    </div>

    <!-- Formulario de Votacion -->
    <form v-else @submit.prevent="enviarVoto" class="voting-form">
      <!-- Encabezado de la Encuesta -->
      <div class="card survey-header-card">
        <div class="survey-badge">
          <ShieldCheck :size="14" />
          <span>Votación Oficial</span>
        </div>
        <h1 class="survey-title">{{ encuesta.titulo }}</h1>
        <p class="survey-description" v-if="encuesta.descripcion">{{ encuesta.descripcion }}</p>
      </div>

      <!-- Preguntas -->
      <div class="questions-list">
        <div
          v-for="(pregunta, index) in encuesta.preguntas"
          :key="pregunta.id"
          class="card question-card"
        >
          <div class="question-header">
            <span class="question-index">Pregunta {{ index + 1 }} de {{ encuesta.preguntas.length }}</span>
            <h3 class="question-text">{{ pregunta.texto }}</h3>
          </div>

          <!-- Opciones con tarjetas interactivas -->
          <div class="options-container">
            <label
              v-for="opcion in pregunta.opciones"
              :key="opcion"
              :class="['option-pill', { 'option-selected': respuestas[pregunta.id] === opcion }]"
            >
              <input
                type="radio"
                :name="pregunta.id"
                :value="opcion"
                v-model="respuestas[pregunta.id]"
                required
                class="hidden-radio"
              />
              <span class="radio-indicator">
                <span class="inner-circle" v-if="respuestas[pregunta.id] === opcion"></span>
              </span>
              <span class="option-label">{{ opcion }}</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Error al enviar -->
      <div v-if="error" class="alert alert-danger">
        <AlertCircle :size="18" />
        <span>{{ error }}</span>
      </div>

      <!-- Boton de Envio -->
      <div class="submit-container">
        <button type="submit" class="btn btn-primary btn-submit" :disabled="enviando">
          <Send :size="17" />
          <span>{{ enviando ? 'Registrando voto...' : 'Confirmar y Enviar Voto' }}</span>
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.votar-view {
  max-width: 680px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.nav-back {
  display: flex;
  justify-content: flex-start;
}

/* Spinner */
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
}

/* Header de la Encuesta */
.survey-header-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: linear-gradient(to bottom, #ffffff, #fafafa);
}

.survey-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--primary);
  background: var(--primary-light);
  border: 1px solid var(--primary-border);
  padding: 3px 10px;
  border-radius: var(--radius-full);
  align-self: flex-start;
}

.survey-title {
  font-size: 1.75rem;
  margin: 4px 0 0 0;
  line-height: 1.3;
}

.survey-description {
  color: var(--text-muted);
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0;
}

/* Lista de Preguntas */
.questions-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.question-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.question-index {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-light);
  display: block;
  margin-bottom: 4px;
}

.question-text {
  font-size: 1.125rem;
  margin: 0;
  color: var(--text-main);
  line-height: 1.4;
}

/* Opciones tipo Tarjeta / Pill */
.options-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-pill {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  background: #ffffff;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}

.option-pill:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
}

.option-pill.option-selected {
  background-color: var(--primary-light);
  border-color: var(--primary);
  box-shadow: 0 0 0 1px var(--primary);
}

.hidden-radio {
  display: none !important;
}

.radio-indicator {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.option-selected .radio-indicator {
  border-color: var(--primary);
  background-color: #ffffff;
}

.inner-circle {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--primary);
}

.option-label {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--text-main);
}

.option-selected .option-label {
  font-weight: 600;
  color: var(--primary);
}

/* Submit */
.submit-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.btn-submit {
  padding: 12px 28px;
  font-size: 0.95rem;
  border-radius: var(--radius-md);
}

/* Success Card */
.success-card {
  text-align: center;
  padding: 48px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.success-icon-wrapper {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background-color: var(--success-light);
  color: var(--success);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--success-border);
}

.success-desc {
  color: var(--text-muted);
  font-size: 1rem;
  max-width: 460px;
  margin: 0;
}

.security-note {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background-color: #f8fafc;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 14px 18px;
  text-align: left;
  max-width: 480px;
  margin: 8px 0 16px 0;
  color: var(--text-muted);
  font-size: 0.8125rem;
  line-height: 1.5;
}

.security-note strong {
  display: block;
  color: var(--text-main);
  margin-bottom: 2px;
}

.security-note svg {
  color: var(--primary);
  flex-shrink: 0;
  margin-top: 2px;
}
</style>
