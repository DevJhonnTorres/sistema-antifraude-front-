<script setup lang="ts">
// =====================================================================
// [VISTA VOTAR] Formulario de votacion de una encuesta
// Flujo: [HUELLA DIGITAL] -> [TOKEN DE VOTO] -> voto (ver stores/votante.ts)
// =====================================================================
import { computed, onMounted, reactive } from 'vue';
import OcticonIcon from '../components/OcticonIcon.vue';
import { vReveal } from '../directives/reveal';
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
        <OcticonIcon name="arrow-left" :size="14" />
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
      <OcticonIcon name="alert" :size="16" />
      <span>{{ encuestas.error ?? 'Encuesta no encontrada' }}</span>
    </div>

    <!-- [VOTO EXITOSO] / [YA VOTASTE] confirmacion con comprobante -->
    <div v-else-if="registro" class="card success-card">
      <div class="success-icon-wrapper">
        <OcticonIcon name="check-circle" :size="32" />
      </div>
      <h2 class="success-title">{{ votante.estadoEnvio === 'listo' ? '¡Voto registrado con exito!' : 'Ya votaste en esta encuesta' }}</h2>
      <p class="success-desc">
        Tu voto para <strong>"{{ encuesta.titulo }}"</strong> quedo registrado de forma segura.
      </p>

      <!-- [COMPROBANTE] identificador del voto para verificarlo luego -->
      <div v-if="registro.comprobante" class="security-note">
        <OcticonIcon name="key" :size="18" />
        <div>
          <strong>Comprobante de voto</strong>
          <p>
            <code>{{ registro.comprobante }}</code>
          </p>
        </div>
      </div>

      <div class="security-note">
        <OcticonIcon name="shield-check" :size="18" />
        <div>
          <strong>Proteccion Anti-Fraude Activa</strong>
          <p>
            Este dispositivo quedo asociado a la encuesta mediante su huella digital. Un segundo intento sera rechazado
            y registrado en la auditoria.
          </p>
        </div>
      </div>

      <RouterLink to="/" class="btn btn-primary">
        <OcticonIcon name="arrow-left" :size="14" />
        <span>Explorar mas encuestas</span>
      </RouterLink>
    </div>

    <!-- [FORMULARIO VOTO] -->
    <form v-else class="voting-form" @submit.prevent="enviarVoto">
      <!-- [ENCABEZADO VISTA] titulo de la encuesta -->
      <div v-reveal class="card survey-header-card">
        <div class="eyebrow survey-badge">
          <OcticonIcon name="shield-check" :size="14" />
          <span>Votacion Oficial</span>
        </div>
        <h1 class="survey-title">{{ encuesta.titulo }}</h1>
        <p v-if="encuesta.descripcion" class="survey-description">{{ encuesta.descripcion }}</p>
      </div>

      <!-- [PREGUNTAS] una tarjeta por pregunta -->
      <div class="questions-list">
        <fieldset v-for="(pregunta, index) in encuesta.preguntas" :key="pregunta.id" v-reveal class="card question-card">
          <div class="question-header">
            <span class="eyebrow question-index">Pregunta {{ index + 1 }} de {{ encuesta.preguntas.length }}</span>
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
        <OcticonIcon name="alert" :size="16" />
        <span>{{ votante.error }}</span>
      </div>

      <!-- [BOTON ENVIAR VOTO] -->
      <div class="submit-container">
        <button
          type="submit"
          class="btn btn-primary btn-submit"
          :disabled="votante.estadoEnvio === 'cargando' || !completas"
        >
          <OcticonIcon name="paper-airplane" :size="16" />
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
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.nav-back {
  display: flex;
  justify-content: flex-start;
}

.voting-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* [ESTILOS] Header de la Encuesta */
.survey-header-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 32px;
}

.survey-badge {
  align-self: flex-start;
}

.survey-title {
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  margin: 4px 0 0 0;
  line-height: 1.1;
}

.survey-description {
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.7;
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
  display: block;
  margin-bottom: 8px;
}

.question-text {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  margin: 0;
  color: var(--ink);
  line-height: 1.3;
}

/* [ESTILOS] Opciones de respuesta */
.options-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.option-pill {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: #ffffff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
  user-select: none;
}

.option-pill:hover {
  background: var(--surface);
  border-color: var(--ink);
}

.option-pill.option-selected {
  background: #ffffff;
  border-color: var(--ink);
  box-shadow: 0 0 0 1px var(--ink);
}

.hidden-radio {
  display: none !important;
}

.radio-indicator {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid var(--dim);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.option-selected .radio-indicator {
  border-color: var(--ink);
}

.inner-circle {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ink);
}

.option-label {
  font-size: 0.9375rem;
  color: var(--ink);
}

.option-selected .option-label {
  font-weight: 500;
}

/* [ESTILOS] Submit */
.submit-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.btn-submit {
  padding: 14px 28px;
  font-size: 0.9375rem;
}

/* [ESTILOS] Success Card */
.success-card {
  text-align: center;
  padding: 56px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.success-icon-wrapper {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #ffffff;
  color: var(--ok);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ok);
}

.success-title {
  font-size: clamp(1.5rem, 3.5vw, 2rem);
  margin: 0;
}

.success-desc {
  color: var(--muted);
  font-size: 1rem;
  max-width: 460px;
  margin: 0;
}

.security-note {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 16px 18px;
  text-align: left;
  max-width: 480px;
  margin: 8px 0 16px 0;
  color: var(--muted);
  font-size: 0.875rem;
  line-height: 1.6;
}

.security-note strong {
  display: block;
  font-family: var(--font-mono);
  font-weight: 400;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--ink);
  margin-bottom: 4px;
}

.security-note p {
  margin: 0;
}

.security-note .octicon {
  color: var(--ink);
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
  color: var(--ink);
}
</style>
