<script setup lang="ts">
// =====================================================================
// [RESULTADOS] [TABULACION] Barras de votos por opcion
// =====================================================================
import OcticonIcon from './OcticonIcon.vue';
import { vReveal } from '../directives/reveal';
import type { ResultadosEncuesta } from '../types/api';
import { porcentaje } from '../utils/formato';

defineProps<{ resultados: ResultadosEncuesta }>();
const emit = defineEmits<{ cerrar: [] }>();

// [RESULTADOS] la opcion con mas votos de la pregunta se marca como "Lider"
const esMayoritaria = (opcion: string, conteo: Record<string, number>): boolean => {
  const max = Math.max(...Object.values(conteo));
  return max > 0 && conteo[opcion] === max;
};
</script>

<template>
  <div v-reveal class="card results-card">
    <div class="results-header">
      <div class="header-left">
        <div class="chart-icon">
          <OcticonIcon name="graph" :size="20" />
        </div>
        <div>
          <span class="results-tag">Reporte de Votacion</span>
          <h3 class="results-title">{{ resultados.titulo }}</h3>
        </div>
      </div>

      <div class="header-left">
        <div class="total-badge">
          <OcticonIcon name="people" :size="14" />
          <span>
            <strong>{{ resultados.total_votos }}</strong>
            {{ resultados.total_votos === 1 ? 'voto registrado' : 'votos registrados' }}
          </span>
        </div>
        <!-- [BOTON CERRAR RESULTADOS] -->
        <button type="button" class="btn btn-secondary btn-sm" title="Cerrar resultados" @click="emit('cerrar')">
          <OcticonIcon name="x" :size="14" />
        </button>
      </div>
    </div>

    <!-- [RESULTADOS] una caja por pregunta -->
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
                  <OcticonIcon name="check" :size="11" /> Lider
                </span>
              </span>
              <span class="opcion-stats">
                <strong>{{ votos }}</strong> {{ votos === 1 ? 'voto' : 'votos' }} ({{
                  porcentaje(votos, resultados.total_votos)
                }}%)
              </span>
            </div>

            <!-- [BARRA DE PROGRESO] -->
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
/* [ESTILOS] [RESULTADOS] */
.results-card {
  margin-bottom: 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 28px;
}

.results-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.chart-icon {
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
}

.results-tag {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--label);
  display: block;
}

.results-title {
  font-size: 1.5rem;
  margin: 4px 0 0 0;
}

.total-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  font-size: 0.875rem;
  color: var(--muted);
}

.total-badge strong {
  color: var(--ink);
  font-weight: 600;
}

/* [ESTILOS] Preguntas */
.questions-results {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.question-result-item {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 20px;
}

.item-header {
  margin-bottom: 18px;
}

.question-num {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--label);
  display: block;
  margin-bottom: 4px;
}

.item-title {
  font-size: 1.125rem;
  margin: 0;
}

/* [ESTILOS] Barras */
.bars-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bar-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bar-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 12px;
  font-size: 0.875rem;
}

.opcion-name {
  font-weight: 500;
  color: var(--ink);
  display: flex;
  align-items: center;
  gap: 8px;
}

.winner-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  background: #ffffff;
  color: var(--ok-text);
  border: 1px solid var(--ok);
  padding: 2px 6px;
  border-radius: var(--radius);
}

.opcion-stats {
  font-family: var(--font-mono);
  color: var(--muted);
  font-size: 0.8125rem;
}

.progress-track {
  width: 100%;
  height: 8px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--dim);
  transition: width 0.7s var(--ease);
}

.progress-fill.leading-fill {
  background: var(--ink);
}
</style>
