<script setup lang="ts">
// =====================================================================
// [VISTA ENCUESTAS] Lista publica de encuestas activas (votante)
// QUE HACE: pagina de inicio; muestra una tarjeta por cada encuesta activa y
//   un boton para ir a votar. No requiere sesion.
// COMO FUNCIONA:
//   1. Al montarse llama encuestas.cargarLista() (tienda src/stores/encuestas.ts ->
//      apiVotante.listarEncuestas -> GET /api/encuestas). Usa cache de 30 s.
//   2. Lee encuestas.lista, encuestas.estadoLista y encuestas.error, y
//      votante.yaVoto(id) (tienda src/stores/votante.ts) para mostrar "Ya votaste".
//   3. Estados: 'cargando' sin datos = [CARGANDO]; 'error' = [MENSAJE ERROR];
//      lista vacia = [ESTADO VACIO]; con datos = [LISTA ENCUESTAS] con [TARJETA ENCUESTA].
// QUIEN LO USA: ruta / (name 'Encuestas') en src/router/index.ts (carga directa, no diferida).
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca <!-- [BOTON X] --> en la plantilla
//     (por ejemplo [BOTON VOTAR], [BOTON ACTUALIZAR LISTA]).
//   - Para mostrar un campo nuevo de la encuesta en la tarjeta -> plantilla aqui + tipo
//     EncuestaPublica en src/types/api.ts + que el backend lo devuelva (aPublica en
//     backend/src/services/encuestas.service.ts).
//   - Para cambiar colores/espaciado -> bloque /* [ESTILOS] */ abajo o variables en src/style.css.
// =====================================================================
import { onMounted } from 'vue';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  ShieldCheck,
  Vote,
} from 'lucide-vue-next';
import { useEncuestasStore } from '../stores/encuestas';
import { useVotanteStore } from '../stores/votante';
import { formatearFechaCorta } from '../utils/formato';

/** [TIENDA PINIA] encuestas: lista publica, estados de carga y error. Ver src/stores/encuestas.ts. */
const encuestas = useEncuestasStore();
/** [TIENDA PINIA] votante: en que encuestas ya voto este navegador (localStorage). Ver src/stores/votante.ts. */
const votante = useVotanteStore();

/**
 * [BASE DE DATOS] [CACHE] onMounted: al entrar se cargan las encuestas.
 * COMO FUNCIONA: cargarLista() reutiliza la lista si tiene menos de 30 s (TTL_CACHE_MS en la tienda);
 *   [BOTON ACTUALIZAR LISTA] fuerza una recarga.
 */
onMounted(() => encuestas.cargarLista());
</script>

<template>
  <div class="encuestas-view">
    <!-- [ENCABEZADO VISTA] titulo y descripcion. Para cambiar los textos edita el <h1> y el <p> de abajo. -->
    <div class="hero-section">
      <div class="hero-badge">
        <ShieldCheck :size="15" />
        <span>Votacion Verificada Anti-Fraude</span>
      </div>
      <h1 class="hero-title">Encuestas Disponibles</h1>
      <p class="hero-subtitle">
        Participa de manera segura y transparente. Cada dispositivo vota una sola vez con un token criptografico y cada
        accion queda auditada.
      </p>
      <!-- [BOTON ACTUALIZAR LISTA] al hacer clic llama encuestas.cargarLista({ forzar: true }) (ignora la cache de 30 s).
           Se deshabilita mientras carga. Para cambiar el texto edita el <span>. -->
      <button
        type="button"
        class="btn btn-secondary btn-sm"
        :disabled="encuestas.estadoLista === 'cargando'"
        @click="encuestas.cargarLista({ forzar: true })"
      >
        <RefreshCw :size="14" />
        <span>Actualizar</span>
      </button>
    </div>

    <!-- [CARGANDO] spinner mientras llega la lista (solo si aun no hay datos). Para cambiar el texto edita "Consultando encuestas...". -->
    <div v-if="encuestas.estadoLista === 'cargando' && encuestas.lista.length === 0" class="state-container">
      <div class="spinner"></div>
      <p class="state-text">Consultando encuestas...</p>
    </div>

    <!-- [MENSAJE ERROR] fallo al cargar la lista (red caida, backend apagado). Texto: encuestas.error (mensajeError en src/services/http.ts). -->
    <div v-else-if="encuestas.estadoLista === 'error'" class="alert alert-danger" role="alert">
      <AlertCircle :size="18" />
      <span>{{ encuestas.error }}</span>
    </div>

    <!-- [ESTADO VACIO] no hay encuestas activas. Incluye un enlace al panel admin ([BOTON IR AL PANEL]). -->
    <div v-else-if="encuestas.lista.length === 0" class="empty-state card">
      <div class="empty-icon">
        <Vote :size="36" />
      </div>
      <h3>No hay encuestas activas</h3>
      <p>Actualmente no hay ninguna votacion abierta. Si eres administrador, puedes crear una desde el panel.</p>
      <!-- [BOTON IR AL PANEL] enlace a /admin (si no hay sesion la guardia manda al login) -->
      <RouterLink to="/admin" class="btn btn-primary">Ir al Panel de Admin</RouterLink>
    </div>

    <!-- [LISTA ENCUESTAS] grilla de tarjetas (una por cada elemento de encuestas.lista) -->
    <div v-else class="encuestas-grid">
      <!-- [TARJETA ENCUESTA] una por encuesta: insignia (Activa / Ya votaste), fecha, titulo, descripcion, numero de preguntas y boton.
           Para mostrar otro dato de la encuesta agrega aqui una linea con {{ encuesta.<campo> }}. -->
      <div v-for="encuesta in encuestas.lista" :key="encuesta.id" class="card card-hover encuesta-card">
        <div class="card-header">
          <span v-if="votante.yaVoto(encuesta.id)" class="badge badge-primary">
            <CheckCircle2 :size="13" />
            Ya votaste
          </span>
          <span v-else class="badge badge-success">
            <span class="dot"></span>
            Activa
          </span>
          <span class="fecha-badge">
            <Calendar :size="13" />
            {{ formatearFechaCorta(encuesta.created_at) }}
          </span>
        </div>

        <div class="card-body">
          <h2 class="encuesta-titulo">{{ encuesta.titulo }}</h2>
          <p class="encuesta-desc">{{ encuesta.descripcion || 'Sin descripcion adicional.' }}</p>
        </div>

        <div class="card-footer">
          <div class="preguntas-count">
            <HelpCircle :size="16" />
            <span>
              {{ encuesta.preguntas.length }} {{ encuesta.preguntas.length === 1 ? 'pregunta' : 'preguntas' }}
            </span>
          </div>

          <!-- [BOTON VOTAR] enlace (RouterLink) a /votar/<id> (ruta 'Votar', VotarView.vue). Dice "Ver encuesta" si ya votaste, si no "Votar ahora". -->
          <RouterLink :to="`/votar/${encuesta.id}`" class="btn btn-primary btn-sm">
            <span>{{ votante.yaVoto(encuesta.id) ? 'Ver encuesta' : 'Votar ahora' }}</span>
            <ArrowRight :size="15" />
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* [ESTILOS] [VISTA ENCUESTAS] contenedor de la pagina (columna con separacion de 24px). */
.encuestas-view {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* [ESTILOS] Hero Section: bloque superior centrado (.hero-section), insignia (.hero-badge), titulo y subtitulo. */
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

/* [ESTILOS] [CARGANDO] Spinner & Estados: .state-container centra el spinner y su texto; @keyframes spin lo hace girar. */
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
  font-size: 0.9375rem;
}

/* [ESTILOS] [ESTADO VACIO] tarjeta centrada con icono, titulo, texto y boton cuando no hay encuestas. */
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

/* [ESTILOS] [TARJETA ENCUESTA] Grid de Encuestas: .encuestas-grid (columnas automaticas de minimo 310px) y partes de cada
   tarjeta (.card-header, .card-body, .encuesta-titulo, .encuesta-desc, .card-footer, .preguntas-count). */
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
