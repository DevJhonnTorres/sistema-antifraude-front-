<script setup lang="ts">
// =====================================================================
// [FORMULARIO ENCUESTA] Crear una encuesta nueva (admin)
// Emite "crear" con los datos ya limpios; la validacion final la hace el backend (Zod).
// =====================================================================
import { reactive } from 'vue';
import OcticonIcon from './OcticonIcon.vue';
import type { NuevaEncuesta } from '../types/api';

interface PreguntaFormulario {
  texto: string;
  opciones: string; // texto separado por comas
}

const emit = defineEmits<{ crear: [datos: NuevaEncuesta] }>();

const nuevaPregunta = (opciones = 'Si, No'): PreguntaFormulario => ({ texto: '', opciones });

const nueva = reactive({
  titulo: '',
  descripcion: '',
  redes: '', // [CIDR] texto separado por comas
  preguntas: [nuevaPregunta()] as PreguntaFormulario[],
});

// "a, b, c" => ['a', 'b', 'c']
const separarPorComas = (texto: string): string[] =>
  texto
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

// [BOTON AGREGAR PREGUNTA]
const agregarPregunta = (): void => {
  nueva.preguntas.push(nuevaPregunta('Opcion 1, Opcion 2'));
};

// [BOTON ELIMINAR PREGUNTA]
const quitarPregunta = (indice: number): void => {
  if (nueva.preguntas.length > 1) nueva.preguntas.splice(indice, 1);
};

// [BOTON PUBLICAR ENCUESTA]
const enviar = (): void => {
  emit('crear', {
    titulo: nueva.titulo.trim(),
    descripcion: nueva.descripcion.trim(),
    redes_permitidas: separarPorComas(nueva.redes),
    preguntas: nueva.preguntas.map((p) => ({ texto: p.texto.trim(), opciones: separarPorComas(p.opciones) })),
  });
  nueva.titulo = '';
  nueva.descripcion = '';
  nueva.redes = '';
  nueva.preguntas = [nuevaPregunta()];
};
</script>

<template>
  <!-- [FORMULARIO ENCUESTA] -->
  <form class="card form-card" @submit.prevent="enviar">
    <div class="form-header">
      <div class="header-icon">
        <OcticonIcon name="checklist" :size="18" />
      </div>
      <div>
        <span class="eyebrow">Nueva encuesta</span>
        <h2 class="form-title">Crear Nueva <em>Encuesta</em></h2>
        <p class="form-subtitle">Configura el titulo, las preguntas y desde que redes se puede votar.</p>
      </div>
    </div>

    <!-- [CAMPOS GENERALES] titulo, descripcion y redes -->
    <div class="form-fields">
      <!-- [CAMPO TITULO] -->
      <div class="field-group">
        <label class="field-label" for="titulo">Titulo de la encuesta *</label>
        <input
          id="titulo"
          v-model="nueva.titulo"
          class="input-text"
          maxlength="200"
          placeholder="Ej: Eleccion de Delegado Estudiantil 2026"
          required
        />
      </div>

      <!-- [CAMPO DESCRIPCION] -->
      <div class="field-group">
        <label class="field-label" for="descripcion">Descripcion o instrucciones</label>
        <input
          id="descripcion"
          v-model="nueva.descripcion"
          class="input-text"
          maxlength="1000"
          placeholder="Ej: Un voto por estudiante."
        />
      </div>

      <!-- [CAMPO REDES PERMITIDAS] [CIDR] -->
      <div class="field-group">
        <label class="field-label" for="redes">
          <OcticonIcon name="globe" :size="13" />
          Redes permitidas (CIDR, opcional)
        </label>
        <input
          id="redes"
          v-model="nueva.redes"
          class="input-text"
          placeholder="Ej: 192.168.1.0/24, 10.0.0.0/8  —  vacio = cualquier red"
        />
        <span class="field-hint">Solo se aceptaran votos desde estas redes (por ejemplo, el wifi del campus).</span>
      </div>
    </div>

    <!-- [PREGUNTAS] lista editable -->
    <div class="questions-section">
      <div class="section-top">
        <span class="section-title">Preguntas de la Encuesta</span>
        <span class="badge badge-primary">{{ nueva.preguntas.length }}</span>
      </div>

      <div class="question-items">
        <div v-for="(pregunta, indice) in nueva.preguntas" :key="indice" class="question-box">
          <div class="box-top">
            <span class="box-number">Pregunta #{{ indice + 1 }}</span>
            <!-- [BOTON ELIMINAR PREGUNTA] -->
            <button
              v-if="nueva.preguntas.length > 1"
              type="button"
              class="btn-icon-danger"
              title="Eliminar pregunta"
              @click="quitarPregunta(indice)"
            >
              <OcticonIcon name="trash" :size="14" />
            </button>
          </div>

          <div class="box-inputs">
            <!-- [CAMPO PREGUNTA] -->
            <input
              v-model="pregunta.texto"
              class="input-text"
              maxlength="300"
              placeholder="Enunciado de la pregunta *"
              required
            />

            <div>
              <!-- [CAMPO OPCIONES] separadas por comas -->
              <input
                v-model="pregunta.opciones"
                class="input-text"
                placeholder="Opciones separadas por comas (ej: Opcion A, Opcion B) *"
                required
              />

              <!-- [VISTA PREVIA OPCIONES] -->
              <div v-if="separarPorComas(pregunta.opciones).length" class="pills-preview">
                <span class="preview-label">Vista previa:</span>
                <span v-for="(opc, i) in separarPorComas(pregunta.opciones)" :key="i" class="badge badge-muted">
                  {{ opc }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- [BOTON AGREGAR PREGUNTA] -->
      <button type="button" class="btn btn-secondary btn-sm" @click="agregarPregunta">
        <OcticonIcon name="plus" :size="14" />
        <span>Anadir otra pregunta</span>
      </button>
    </div>

    <!-- [BOTON PUBLICAR ENCUESTA] -->
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">
        <OcticonIcon name="plus-circle" :size="16" />
        <span>Publicar Encuesta</span>
      </button>
    </div>
  </form>
</template>

<style scoped>
/* [ESTILOS] [FORMULARIO ENCUESTA] */
.form-card {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 32px;
  padding: 28px;
}

.form-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
}

.header-icon {
  width: 44px;
  height: 44px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.form-title {
  font-size: 1.5rem;
  margin: 4px 0 0;
}

.form-subtitle {
  font-size: 0.875rem;
  color: var(--muted);
  margin: 4px 0 0 0;
}

.form-fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  color: var(--label);
}

.field-hint {
  font-size: 0.8125rem;
  color: var(--dim);
}

/* [ESTILOS] Preguntas */
.questions-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-title {
  font-family: var(--font-mono);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.22em;
  color: var(--ink);
}

.question-items {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.question-box {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.box-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.box-number {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  color: var(--ink);
}

.btn-icon-danger {
  background: transparent;
  border: 1px solid transparent;
  color: var(--err);
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.btn-icon-danger:hover {
  background: var(--err-bg);
  border-color: var(--err-line);
}

.box-inputs {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pills-preview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.preview-label {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--label);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}
</style>
