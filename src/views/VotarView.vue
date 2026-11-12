<script setup lang="ts">
// =====================================================================
// [VISTA VOTAR] Formulario de votacion de una encuesta
// Flujo: [HUELLA DIGITAL] -> [TOKEN DE VOTO] -> voto (ver stores/votante.ts)
// =====================================================================
import { computed, onMounted, reactive } from 'vue';
import { AlertCircle, ArrowLeft, CheckCircle2, Fingerprint, Send, ShieldCheck } from 'lucide-vue-next';
import { useEncuestasStore } from '../stores/encuestas';
import { useVotanteStore } from '../stores/votante';
import type { RespuestaVotoEnviada } from '../types/api';

const props = defineProps<{ id: string }>();

const encuestas = useEncuestasStore();
const votante = useVotanteStore();

// [OPCIONES DE RESPUESTA] pregunta_id -> opcion elegida
const respuestas = reactive<Record<string, string>>({});

const encuesta = computed(() => encuestas.porId[props.id] ?? null);
const estadoCarga = computed(() => (encuesta.value ? 'listo' : (encuestas.estadoDetalle[props.id] ?? 'cargando')));
const registro = computed(() => votante.votadas[props.id] ?? null);
const completas = computed(() => encuesta.value?.preguntas.every((p) => respuestas[p.id] !== undefined) ?? false);

// [BOTON ENVIAR VOTO]
const enviarVoto = async (): Promise<void> => {
  if (!encuesta.value || !completas.value) return;
  const lista: RespuestaVotoEnviada[] = encuesta.value.preguntas.map((p) => ({
    pregunta_id: p.id,
    opcion: respuestas[p.id] ?? '',
  }));
  await votante.enviarVoto(props.id, lista);
};

onMounted(() => {
  votante.reiniciarEnvio();
  void encuestas.cargarDetalle(props.id);
});
</script>

<template>
  <div class="votar-view">
    <!-- [BOTON VOLVER] regresa a la lista de encuestas -->
    <div class="nav-back">
      <RouterLink to="/" class="btn btn-secondary btn-sm">
        <ArrowLeft :size="16" />
        <span>Volver a encuestas</span>
      </RouterLink>
    </div>

    <!-- [CARGANDO] -->
    <div v-if="estadoCarga === 'cargando'" class="state-container">
      <div class="spinner"></div>
      <p class="state-text">Cargando formulario de votacion...</p>
    </div>

    <!-- [MENSAJE ERROR] la encuesta no existe o esta cerrada -->
    <div v-else-if="!encuesta" class="alert alert-danger" role="alert">
      <AlertCircle :size="18" />
      <span>{{ encuestas.error ?? 'Encuesta no encontrada' }}</span>
    </div>

    <!-- [VOTO EXITOSO] / [YA VOTASTE] confirmacion con comprobante -->
    <div v-else-if="registro" class="card success-card">
      <div class="success-icon-wrapper">
        <CheckCircle2 :size="48" />
      </div>
      <h2>{{ votante.estadoEnvio === 'listo' ? '¡Voto registrado con exito!' : 'Ya votaste en esta encuesta' }}</h2>
      <p class="success-desc">
        Tu voto para <strong>"{{ encuesta.titulo }}"</strong> quedo registrado de forma segura.
      </p>

      <!-- [COMPROBANTE] identificador del voto para verificarlo luego -->
      <div v-if="registro.comprobante" class="security-note">
        <Fingerprint :size="18" />
        <div>
          <strong>Comprobante de voto</strong>
          <p>
            <code>{{ registro.comprobante }}</code>
          </p>
        </div>
      </div>

      <div class="security-note">
        <ShieldCheck :size="18" />
        <div>
          <strong>Proteccion Anti-Fraude Activa</strong>
          <p>
            Este dispositivo quedo asociado a la encuesta mediante su huella digital. Un segundo intento sera rechazado
            y registrado en la auditoria.
          </p>
        </div>
      </div>

      <RouterLink to="/" class="btn btn-primary">
        <ArrowLeft :size="16" />
        <span>Explorar mas encuestas</span>
      </RouterLink>
    </div>

    <!-- [FORMULARIO VOTO] -->
    <form v-else class="voting-form" @submit.prevent="enviarVoto">
      <!-- [ENCABEZADO VISTA] titulo de la encuesta -->
      <div class="card survey-header-card">
        <div class="survey-badge">
          <ShieldCheck :size="14" />
          <span>Votacion Oficial</span>
        </div>
        <h1 class="survey-title">{{ encuesta.titulo }}</h1>
        <p v-if="encuesta.descripcion" class="survey-description">{{ encuesta.descripcion }}</p>
      </div>

      <!-- [PREGUNTAS] una tarjeta por pregunta -->
      <div class="questions-list">
        <fieldset v-for="(pregunta, index) in encuesta.preguntas" :key="pregunta.id" class="card question-card">
          <div class="question-header">
            <span class="question-index">Pregunta {{ index + 1 }} de {{ encuesta.preguntas.length }}</span>
            <legend class="question-text">{{ pregunta.texto }}</legend>
          </div>

          <!-- [OPCIONES DE RESPUESTA] botones de opcion (radio) -->
          <div class="options-container">
            <label
              v-for="opcion in pregunta.opciones"
              :key="opcion"
              :class="['option-pill', { 'option-selected': respuestas[pregunta.id] === opcion }]"
            >
              <input
                v-model="respuestas[pregunta.id]"
                type="radio"
                :name="pregunta.id"
                :value="opcion"
                required
                class="hidden-radio"
              />
              <span class="radio-indicator">
                <span v-if="respuestas[pregunta.id] === opcion" class="inner-circle"></span>
              </span>
              <span class="option-label">{{ opcion }}</span>
            </label>
          </div>
        </fieldset>
      </div>

      <!-- [MENSAJE ERROR] rechazo del voto (ya voto, red no permitida, riesgo alto...) -->
      <div v-if="votante.estadoEnvio === 'error'" class="alert alert-danger" role="alert">
        <AlertCircle :size="18" />
        <span>{{ votante.error }}</span>
      </div>

      <!-- [BOTON ENVIAR VOTO] -->
      <div class="submit-container">
        <button
          type="submit"
          class="btn btn-primary btn-submit"
          :disabled="votante.estadoEnvio === 'cargando' || !completas"
        >
          <Send :size="17" />
          <span>{{
            votante.estadoEnvio === 'cargando' ? 'Verificando y registrando...' : 'Confirmar y Enviar Voto'
          }}</span>
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
/* [ESTILOS] [VISTA VOTAR] */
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

/* [ESTILOS] Spinner */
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
  to {
    transform: rotate(360deg);
  }
}

.state-text {
  color: var(--text-muted);
}

/* [ESTILOS] Header de la Encuesta */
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

/* [ESTILOS] Lista de Preguntas */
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

/* [ESTILOS] Opciones tipo Tarjeta / Pill */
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

/* [ESTILOS] Submit */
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

/* [ESTILOS] Success Card */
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

/* [ESTILOS] [PREGUNTAS] fieldset sin estilos del navegador */
fieldset.question-card {
  margin: 0;
  min-width: 0;
}

legend.question-text {
  padding: 0;
}

.security-note code {
  font-size: 0.78rem;
  word-break: break-all;
}
</style>
