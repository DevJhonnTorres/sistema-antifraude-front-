<script setup lang="ts">
// =====================================================================
// [RESULTADOS] [TABULACION] [COMPONENTE] Barras de votos por opcion
// QUE HACE: tarjeta con el titulo de la encuesta, el total de votos y, por cada pregunta,
//   una barra de progreso por opcion (con cantidad y porcentaje). Marca la opcion lider.
// COMO FUNCIONA:
//   1. Recibe por prop "resultados" (tipo ResultadosEncuesta, src/types/api.ts) con el conteo por opcion;
//      NO llama a la API (el padre ya la llamo: admin.verResultados -> GET /api/admin/encuestas/:id/resultados).
//   2. porcentaje() (src/utils/formato.ts) convierte votos / total_votos en un % redondeado.
//   3. [BOTON CERRAR RESULTADOS] emite el evento "cerrar"; el padre llama admin.cerrarResultados().
//   4. No tiene estados cargando/error propios: el padre solo lo pinta cuando hay resultados.
//      Si una pregunta no tiene votos las barras salen en 0%.
// QUIEN LO USA: src/views/AdminView.vue (<ResultadosEncuesta v-if="admin.resultadosActuales" ... />),
//   que aparece al pulsar [BOTON RESULTADOS] en TablaEncuestas.vue.
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca <!-- [BOTON X] --> en la plantilla.
//   - Para mostrar un dato nuevo -> plantilla aqui + ResultadosEncuesta en src/types/api.ts + que el backend lo
//     devuelva (resultados() en backend/src/services/encuestas.service.ts).
//   - Para cambiar colores de las barras -> .progress-fill y .leading-fill en el bloque /* [ESTILOS] */ de abajo.
// =====================================================================
import { BarChart3, CheckCircle, Users, X } from 'lucide-vue-next';
import type { ResultadosEncuesta } from '../types/api';
import { porcentaje } from '../utils/formato';

/** [RESULTADOS] prop resultados: datos a dibujar (titulo, total_votos y preguntas con conteo por opcion). Los entrega AdminView. */
defineProps<{ resultados: ResultadosEncuesta }>();
/** [BOTON CERRAR RESULTADOS] emit "cerrar": avisa al padre que el usuario quiere ocultar esta tarjeta. */
const emit = defineEmits<{ cerrar: [] }>();

/**
 * [RESULTADOS] esMayoritaria: dice si una opcion es la lider de su pregunta.
 * COMO FUNCIONA: busca el maximo del conteo; es lider si ese maximo es mayor que 0 y la opcion lo iguala
 *   (en un empate varias opciones salen como "Lider"). SI QUIERES CAMBIAR: la regla de desempate se cambia aqui.
 */
const esMayoritaria = (opcion: string, conteo: Record<string, number>): boolean => {
  const max = Math.max(...Object.values(conteo));
  return max > 0 && conteo[opcion] === max;
};
</script>

<template>
  <!-- [RESULTADOS] tarjeta completa de resultados -->
  <div class="card results-card">
    <!-- [ENCABEZADO VISTA] icono, "Reporte de Votacion", titulo de la encuesta, insignia de total de votos y boton cerrar. -->
    <div class="results-header">
      <div class="header-left">
        <div class="chart-icon">
          <BarChart3 :size="22" />
        </div>
        <div>
          <span class="results-tag">Reporte de Votacion</span>
          <h3 class="results-title">{{ resultados.titulo }}</h3>
        </div>
      </div>

      <div class="header-left">
        <!-- [TOTAL VOTOS] insignia con resultados.total_votos (singular/plural segun la cantidad) -->
        <div class="total-badge">
          <Users :size="16" />
          <span>
            <strong>{{ resultados.total_votos }}</strong>
            {{ resultados.total_votos === 1 ? 'voto registrado' : 'votos registrados' }}
          </span>
        </div>
        <!-- [BOTON CERRAR RESULTADOS] al hacer clic emite "cerrar" (AdminView llama admin.cerrarResultados()). -->
        <button type="button" class="btn btn-secondary btn-sm" title="Cerrar resultados" @click="emit('cerrar')">
          <X :size="15" />
        </button>
      </div>
    </div>

    <!-- [RESULTADOS] una caja por pregunta (resultados.preguntas), con una barra por cada opcion del conteo -->
    <div class="questions-results">
      <div v-for="(pregunta, index) in resultados.preguntas" :key="pregunta.id" class="question-result-item">
        <div class="item-header">
          <span class="question-num">Pregunta #{{ index + 1 }}</span>
          <h4 class="item-title">{{ pregunta.texto }}</h4>
        </div>

        <div class="bars-container">
          <div v-for="(votos, opcion) in pregunta.conteo" :key="opcion" class="bar-item">
            <div class="bar-labels">
              <span class="opcion-name">
                {{ opcion }}
                <span v-if="esMayoritaria(String(opcion), pregunta.conteo)" class="winner-tag">
                  <CheckCircle :size="12" /> Lider
                </span>
              </span>
              <span class="opcion-stats">
                <strong>{{ votos }}</strong> {{ votos === 1 ? 'voto' : 'votos' }} ({{
                  porcentaje(votos, resultados.total_votos)
                }}%)
              </span>
            </div>

            <!-- [BARRA DE PROGRESO] el ancho es el porcentaje de votos de la opcion; la lider usa la clase .leading-fill (verde). -->
            <div class="progress-track">
              <div
                class="progress-fill"
                :style="{ width: `${porcentaje(votos, resultados.total_votos)}%` }"
                :class="{ 'leading-fill': esMayoritaria(String(opcion), pregunta.conteo) }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* [ESTILOS] [RESULTADOS] tarjeta (.results-card) y su encabezado: .results-header, .header-left, .chart-icon, .results-tag,
   .results-title y .total-badge (insignia de total de votos). */
.results-card {
  margin-bottom: 32px;
  background: #ffffff;
  border: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.results-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.chart-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background-color: var(--primary-light);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.results-tag {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--primary);
  display: block;
}

.results-title {
  font-size: 1.25rem;
  margin: 2px 0 0 0;
}

.total-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background-color: #f8fafc;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-full);
  font-size: 0.84rem;
  color: var(--text-muted);
}

.total-badge strong {
  color: var(--text-main);
}

/* [ESTILOS] Preguntas: .questions-results (columna) y .question-result-item (caja gris de cada pregunta) con .question-num y .item-title. */
.questions-results {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.question-result-item {
  background-color: #f8fafc;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 20px;
}

.item-header {
  margin-bottom: 16px;
}

.question-num {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text-light);
  display: block;
  margin-bottom: 2px;
}

.item-title {
  font-size: 1.05rem;
  margin: 0;
  color: var(--text-main);
}

/* [ESTILOS] [BARRA DE PROGRESO] Barras: .bar-item/.bar-labels (nombre de opcion + estadisticas), .winner-tag (insignia "Lider"),
   .progress-track (fondo gris) y .progress-fill (relleno azul, animado con transition; .leading-fill lo pone verde). */
.bars-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.bar-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bar-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
}

.opcion-name {
  font-weight: 600;
  color: var(--text-main);
  display: flex;
  align-items: center;
  gap: 8px;
}

.winner-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.72rem;
  font-weight: 700;
  background-color: var(--success-light);
  color: var(--success-text);
  border: 1px solid var(--success-border);
  padding: 2px 7px;
  border-radius: var(--radius-full);
}

.opcion-stats {
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.progress-track {
  width: 100%;
  height: 10px;
  background-color: #e2e8f0;
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #818cf8, #6366f1);
  border-radius: var(--radius-full);
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.progress-fill.leading-fill {
  background: linear-gradient(90deg, #34d399, #10b981);
}
</style>
