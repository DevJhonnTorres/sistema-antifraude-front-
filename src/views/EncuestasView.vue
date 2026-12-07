<script setup lang="ts">
// =====================================================================
// [VISTA ENCUESTAS] Lista publica de encuestas activas (votante)
// =====================================================================
import { onMounted } from 'vue';
import OcticonIcon from '../components/OcticonIcon.vue';
import { vReveal } from '../directives/reveal';
import { useEncuestasStore } from '../stores/encuestas';
import { useVotanteStore } from '../stores/votante';
import { formatearFechaCorta } from '../utils/formato';

const encuestas = useEncuestasStore();
const votante = useVotanteStore();

// [BASE DE DATOS] al entrar se cargan las encuestas (usa cache de 30 s)
onMounted(() => encuestas.cargarLista());
</script>

<template>
  <div class="encuestas-view">
    <!-- [ENCABEZADO VISTA] titulo y descripcion -->
    <div v-reveal class="hero-section">
      <div class="bg-grid hero-grid" aria-hidden="true"></div>
      <div class="eyebrow hero-badge">
        <OcticonIcon name="shield-check" :size="14" />
        <span>Votacion Verificada Anti-Fraude</span>
      </div>
      <h1 class="hero-title">Encuestas <em>Disponibles</em></h1>
      <p class="hero-subtitle">
        Participa de manera segura y transparente. Cada dispositivo vota una sola vez con un token criptografico y cada
        accion queda auditada.
      </p>
      <!-- [BOTON ACTUALIZAR LISTA] fuerza recargar ignorando la cache -->
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="encuestas.estadoLista === 'cargando'"
        @click="encuestas.cargarLista({ forzar: true })"
      >
        <OcticonIcon name="sync" :size="14" />
        <span>Actualizar</span>
      </button>
    </div>

    <!-- [CARGANDO] spinner mientras llega la lista -->
    <div v-if="encuestas.estadoLista === 'cargando' && encuestas.lista.length === 0" class="state-container">
      <div class="spinner"></div>
      <p class="state-text">Consultando encuestas...</p>
    </div>

    <!-- [MENSAJE ERROR] fallo al cargar -->
    <div v-else-if="encuestas.estadoLista === 'error'" class="alert alert-danger" role="alert">
      <OcticonIcon name="alert" :size="16" />
      <span>{{ encuestas.error }}</span>
    </div>

    <!-- [ESTADO VACIO] no hay encuestas activas -->
    <div v-else-if="encuestas.lista.length === 0" class="empty-state card">
      <div class="empty-icon">
        <OcticonIcon name="checklist" :size="28" />
      </div>
      <h3>No hay encuestas activas</h3>
      <p>Actualmente no hay ninguna votacion abierta. Si eres administrador, puedes crear una desde el panel.</p>
      <RouterLink to="/admin" class="btn btn-primary">Ir al Panel de Admin</RouterLink>
    </div>

    <!-- [LISTA ENCUESTAS] grilla de tarjetas -->
    <div v-else class="encuestas-grid">
      <!-- [TARJETA ENCUESTA] una por encuesta -->
      <div v-for="encuesta in encuestas.lista" :key="encuesta.id" v-reveal class="card card-hover encuesta-card">
        <div class="card-header">
          <span v-if="votante.yaVoto(encuesta.id)" class="badge badge-primary">
            <OcticonIcon name="check-circle" :size="12" />
            Ya votaste
          </span>
          <span v-else class="badge badge-success">
            <span class="dot"></span>
            Activa
          </span>
          <span class="fecha-badge">
            <OcticonIcon name="calendar" :size="12" />
            {{ formatearFechaCorta(encuesta.created_at) }}
          </span>
        </div>

        <div class="card-body">
          <h2 class="encuesta-titulo">{{ encuesta.titulo }}</h2>
          <p class="encuesta-desc">{{ encuesta.descripcion || 'Sin descripcion adicional.' }}</p>
        </div>

        <div class="card-footer">
          <div class="preguntas-count">
            <OcticonIcon name="question" :size="14" />
            <span>
              {{ encuesta.preguntas.length }} {{ encuesta.preguntas.length === 1 ? 'pregunta' : 'preguntas' }}
            </span>
          </div>

          <!-- [BOTON VOTAR] abre el formulario de la encuesta -->
          <RouterLink :to="`/votar/${encuesta.id}`" class="btn btn-primary btn-sm">
            <span>{{ votante.yaVoto(encuesta.id) ? 'Ver encuesta' : 'Votar ahora' }}</span>
            <OcticonIcon name="arrow-right" :size="14" />
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* [ESTILOS] [VISTA ENCUESTAS] */
.encuestas-view {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* [ESTILOS] Hero Section */
.hero-section {
  position: relative;
  text-align: left;
  max-width: 760px;
  padding: 8px 0 8px;
}

.hero-grid {
  position: absolute;
  inset: -56px -48px -20px;
  pointer-events: none;
}

.hero-section > :not(.hero-grid) {
  position: relative;
}

.hero-badge {
  margin-bottom: 20px;
}

.hero-title {
  margin-bottom: 16px;
}

.hero-subtitle {
  color: var(--muted);
  font-size: 1.0625rem;
  line-height: 1.7;
  max-width: 600px;
  margin-bottom: 24px;
}

/* [ESTILOS] Estado Vacio */
.empty-state {
  text-align: center;
  padding: 56px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  width: 64px;
  height: 64px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.empty-state h3 {
  margin: 0;
}

.empty-state p {
  color: var(--muted);
  max-width: 440px;
  margin: 0 0 8px 0;
}

/* [ESTILOS] Grid de Encuestas */
.encuestas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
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
  gap: 8px;
  margin-bottom: 20px;
}

.fecha-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--label);
}

.card-body {
  flex: 1;
  margin-bottom: 24px;
}

.encuesta-titulo {
  font-size: 1.375rem;
  margin-bottom: 8px;
  line-height: 1.25;
}

.encuesta-desc {
  color: var(--muted);
  font-size: 0.9375rem;
  line-height: 1.6;
  margin: 0;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.preguntas-count {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--label);
}
</style>
