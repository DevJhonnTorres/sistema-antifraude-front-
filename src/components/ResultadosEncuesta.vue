<script setup lang="ts">
// =====================================================================
// [RESULTADOS] [TABULACION] Barras de votos por opcion
// =====================================================================
import { BarChart3, CheckCircle, Users, X } from 'lucide-vue-next';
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
  <div class="card results-card">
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
        <div class="total-badge">
          <Users :size="16" />
          <span>
            <strong>{{ resultados.total_votos }}</strong>
            {{ resultados.total_votos === 1 ? 'voto registrado' : 'votos registrados' }}
          </span>
        </div>
        <!-- [BOTON CERRAR RESULTADOS] -->
        <button type="button" class="btn btn-secondary btn-sm" title="Cerrar resultados" @click="emit('cerrar')">
          <X :size="15" />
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
                  <CheckCircle :size="12" /> Lider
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

/* [ESTILOS] Preguntas */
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

/* [ESTILOS] Barras */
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
