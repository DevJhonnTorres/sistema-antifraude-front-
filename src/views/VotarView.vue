<script setup lang="ts">
// =====================================================================
// [VISTA VOTAR] Formulario de votacion de una encuesta
// Flujo: [HUELLA DIGITAL] -> [TOKEN DE VOTO] -> voto (ver stores/votante.ts)
// QUE HACE: muestra las preguntas de UNA encuesta, deja elegir una opcion por
//   pregunta y envia el voto. Despues muestra la confirmacion con el comprobante.
// COMO FUNCIONA:
//   1. Al montarse: votante.reiniciarEnvio() y encuestas.cargarDetalle(id)
//      (GET /api/encuestas/:id; si ya esta en la cache de Pinia no se pide otra vez).
//   2. El usuario elige una opcion por pregunta (objeto "respuestas"). El boton de
//      enviar queda deshabilitado hasta que "completas" sea true.
//   3. [BOTON ENVIAR VOTO] llama enviarVoto() -> votante.enviarVoto() que hace:
//      calcularHuella() (src/services/huella.ts) -> POST /encuestas/:id/token ->
//      POST /encuestas/:id/votar con ese token -> guarda el comprobante en localStorage.
//   4. Estados que pinta la plantilla (en este orden):
//      [CARGANDO] (cargando la encuesta) -> [MENSAJE ERROR] (no existe o cerrada) ->
//      [VOTO EXITOSO]/[YA VOTASTE] (hay registro en votante.votadas) -> [FORMULARIO VOTO].
//      Dentro del formulario: errores de rechazo (YA_VOTO, RIESGO_ALTO, RED_NO_PERMITIDA,
//      ENCUESTA_CERRADA, TOKEN_*) salen en [MENSAJE ERROR] con votante.error.
// QUIEN LO USA: ruta /votar/:id (name 'Votar') en src/router/index.ts (carga diferida);
//   el parametro :id llega como prop gracias a props: true. Lo abre [BOTON VOTAR] en EncuestasView.vue.
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca <!-- [BOTON X] --> en la plantilla
//     (por ejemplo [BOTON ENVIAR VOTO], [BOTON VOLVER]).
//   - Para cambiar el flujo del voto (pasos huella/token) -> src/stores/votante.ts (enviarVoto),
//     no esta vista. Ver GUIA-DE-CAMBIOS.md.
//   - Para agregar un campo nuevo -> plantilla aqui + tipo en src/types/api.ts + accion en
//     src/stores/... + backend (schemas/index.ts, repositorio, migracion).
//   - Para cambiar colores/espaciado -> bloque /* [ESTILOS] */ abajo o variables en src/style.css.
// =====================================================================
import { computed, onMounted, reactive } from 'vue';
import { AlertCircle, ArrowLeft, CheckCircle2, Fingerprint, Send, ShieldCheck } from 'lucide-vue-next';
import { useEncuestasStore } from '../stores/encuestas';
import { useVotanteStore } from '../stores/votante';
import type { RespuestaVotoEnviada } from '../types/api';

/** [RUTAS] props.id: id de la encuesta, viene de la URL /votar/:id (router con props: true). */
const props = defineProps<{ id: string }>();

/** [TIENDA PINIA] encuestas: detalle de la encuesta (porId, estadoDetalle, error). Ver src/stores/encuestas.ts. */
const encuestas = useEncuestasStore();
/** [TIENDA PINIA] votante: envio del voto y registro de votos hechos (localStorage). Ver src/stores/votante.ts. */
const votante = useVotanteStore();

/** [OPCIONES DE RESPUESTA] respuestas: pregunta_id -> opcion elegida. COMO FUNCIONA: cada radio de la plantilla hace v-model sobre respuestas[pregunta.id]. */
const respuestas = reactive<Record<string, string>>({});

/** [TIENDA PINIA] encuesta: la encuesta de esta ruta tomada de la cache normalizada (porId), o null si aun no llega. */
const encuesta = computed(() => encuestas.porId[props.id] ?? null);
/** [ESTADO CARGA] estadoCarga: 'listo' si la encuesta ya esta, si no el estado del detalle ('cargando' por defecto). Decide si se muestra [CARGANDO]. */
const estadoCarga = computed(() => (encuesta.value ? 'listo' : (encuestas.estadoDetalle[props.id] ?? 'cargando')));
/** [YA VOTASTE] registro: comprobante guardado en este navegador para esta encuesta, o null. COMO FUNCIONA: si existe, la plantilla muestra la tarjeta de exito en vez del formulario. */
const registro = computed(() => votante.votadas[props.id] ?? null);
/** [OPCIONES DE RESPUESTA] completas: true cuando TODAS las preguntas tienen una opcion elegida. COMO FUNCIONA: habilita [BOTON ENVIAR VOTO] y enviarVoto(). */
const completas = computed(() => encuesta.value?.preguntas.every((p) => respuestas[p.id] !== undefined) ?? false);

/**
 * [BOTON ENVIAR VOTO] enviarVoto: se ejecuta al enviar el formulario.
 * COMO FUNCIONA: si no hay encuesta o faltan respuestas no hace nada; arma la lista { pregunta_id, opcion }
 *   y llama votante.enviarVoto(id, lista) (huella -> token -> voto, ver src/stores/votante.ts).
 *   El exito o error se refleja en votante.estadoEnvio / votante.error (la plantilla reacciona sola).
 * SI QUIERES CAMBIAR: lo que se envia por pregunta -> el map de "lista" + RespuestaVotoEnviada en src/types/api.ts + votarSchema en el backend.
 */
const enviarVoto = async (): Promise<void> => {
  if (!encuesta.value || !completas.value) return;
  const lista: RespuestaVotoEnviada[] = encuesta.value.preguntas.map((p) => ({
    pregunta_id: p.id,
    opcion: respuestas[p.id] ?? '',
  }));
  await votante.enviarVoto(props.id, lista);
};

/**
 * [BASE DE DATOS] onMounted: al abrir la pantalla limpia el estado de un envio anterior (reiniciarEnvio)
 * y pide la encuesta al backend (cargarDetalle; usa la cache si ya la tiene).
 */
onMounted(() => {
  votante.reiniciarEnvio();
  void encuestas.cargarDetalle(props.id);
});
</script>

<template>
  <div class="votar-view">
    <!-- [BOTON VOLVER] enlace (RouterLink) a "/" (lista de encuestas). Para cambiar el texto edita el <span>. -->
    <div class="nav-back">
      <RouterLink to="/" class="btn btn-secondary btn-sm">
        <ArrowLeft :size="16" />
        <span>Volver a encuestas</span>
      </RouterLink>
    </div>

    <!-- [CARGANDO] spinner mientras llega la encuesta (estadoCarga === 'cargando'). Texto: "Cargando formulario de votacion...". -->
    <div v-if="estadoCarga === 'cargando'" class="state-container">
      <div class="spinner"></div>
      <p class="state-text">Cargando formulario de votacion...</p>
    </div>

    <!-- [MENSAJE ERROR] la encuesta no existe o esta cerrada (404 NO_ENCONTRADO "Encuesta no encontrada o cerrada"). Texto: encuestas.error. -->
    <div v-else-if="!encuesta" class="alert alert-danger" role="alert">
      <AlertCircle :size="18" />
      <span>{{ encuestas.error ?? 'Encuesta no encontrada' }}</span>
    </div>

    <!-- [VOTO EXITOSO] / [YA VOTASTE] confirmacion con comprobante. Titulo "¡Voto registrado con exito!" si acaba de votar
         (votante.estadoEnvio === 'listo') o "Ya votaste en esta encuesta" si ya habia votado (localStorage o error YA_VOTO). -->
    <div v-else-if="registro" class="card success-card">
      <div class="success-icon-wrapper">
        <CheckCircle2 :size="48" />
      </div>
      <h2>{{ votante.estadoEnvio === 'listo' ? '¡Voto registrado con exito!' : 'Ya votaste en esta encuesta' }}</h2>
      <p class="success-desc">
        Tu voto para <strong>"{{ encuesta.titulo }}"</strong> quedo registrado de forma segura.
      </p>

      <!-- [COMPROBANTE] identificador del voto (id que devuelve el backend). Vacio si el "ya voto" lo detecto el servidor y no hay comprobante local. -->
      <div v-if="registro.comprobante" class="security-note">
        <Fingerprint :size="18" />
        <div>
          <strong>Comprobante de voto</strong>
          <p>
            <code>{{ registro.comprobante }}</code>
          </p>
        </div>
      </div>

      <!-- [ANTI-FRAUDE] nota informativa sobre la proteccion por huella digital (solo texto) -->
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

      <!-- [BOTON EXPLORAR ENCUESTAS] enlace a "/" (lista de encuestas) -->
      <RouterLink to="/" class="btn btn-primary">
        <ArrowLeft :size="16" />
        <span>Explorar mas encuestas</span>
      </RouterLink>
    </div>

    <!-- [FORMULARIO VOTO] al enviarse (@submit.prevent) llama enviarVoto() sin recargar la pagina -->
    <form v-else class="voting-form" @submit.prevent="enviarVoto">
      <!-- [ENCABEZADO VISTA] titulo y descripcion de la encuesta (encuesta.titulo / encuesta.descripcion) -->
      <div class="card survey-header-card">
        <div class="survey-badge">
          <ShieldCheck :size="14" />
          <span>Votacion Oficial</span>
        </div>
        <h1 class="survey-title">{{ encuesta.titulo }}</h1>
        <p v-if="encuesta.descripcion" class="survey-description">{{ encuesta.descripcion }}</p>
      </div>

      <!-- [PREGUNTAS] una tarjeta (fieldset) por pregunta de la encuesta, en el orden que manda el backend -->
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

      <!-- [MENSAJE ERROR] rechazo del voto: YA_VOTO (409), RIESGO_ALTO (403), RED_NO_PERMITIDA / RED_BLOQUEADA (403),
           ENCUESTA_CERRADA (409), TOKEN_INVALIDO / TOKEN_VENCIDO / TOKEN_USADO, LIMITE_PETICIONES (429)...
           El texto es votante.error (mensaje del backend via mensajeError en src/services/http.ts). -->
      <div v-if="votante.estadoEnvio === 'error'" class="alert alert-danger" role="alert">
        <AlertCircle :size="18" />
        <span>{{ votante.error }}</span>
      </div>

      <!-- [BOTON ENVIAR VOTO] type=submit: al hacer clic dispara el submit del formulario -> enviarVoto().
           Deshabilitado mientras se envia (estadoEnvio 'cargando') o si faltan respuestas (!completas).
           Para cambiar el texto edita los dos textos del <span>. -->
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
/* [ESTILOS] [VISTA VOTAR] contenedor de la pantalla (columna centrada de maximo 680px) y .nav-back (fila del boton Volver). */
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

/* [ESTILOS] [CARGANDO] Spinner: .state-container centra el spinner y .spinner/@keyframes spin lo animan. */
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

/* [ESTILOS] Header de la Encuesta: tarjeta superior con insignia "Votacion Oficial", titulo y descripcion. */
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

/* [ESTILOS] [PREGUNTAS] Lista de Preguntas: .questions-list (columna), .question-card (tarjeta), .question-index y .question-text. */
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

/* [ESTILOS] [OPCIONES DE RESPUESTA] Opciones tipo Tarjeta / Pill: .option-pill (cada opcion), .option-selected (la elegida),
   .hidden-radio (radio nativo oculto), .radio-indicator/.inner-circle (circulo falso) y .option-label. */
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

/* [ESTILOS] [BOTON ENVIAR VOTO] Submit: .submit-container alinea a la derecha y .btn-submit da el tamano del boton. */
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

/* [ESTILOS] [VOTO EXITOSO] Success Card: tarjeta de confirmacion (.success-card), circulo verde del icono, .success-desc y
   .security-note (cajas informativas de comprobante y proteccion anti-fraude). */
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

/* [ESTILOS] [PREGUNTAS] fieldset/legend sin estilos del navegador (quita el borde y el margen por defecto) y .security-note code
   (el comprobante se parte en varias lineas si es largo). */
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
