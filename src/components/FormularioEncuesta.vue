<script setup lang="ts">
// =====================================================================
// [FORMULARIO ENCUESTA] Crear una encuesta nueva (admin)
// Emite "crear" con los datos ya limpios; la validacion final la hace el backend (Zod).
// =====================================================================
import { reactive, ref } from 'vue';
import { Network, Plus, PlusCircle, Sparkles, Trash2 } from 'lucide-vue-next';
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
  nombre: '',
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

// [VALIDACION] [CAMPO NOMBRE] limites de largo del nombre
const NOMBRE_MIN = 3;
const NOMBRE_MAX = 15;
const errorNombre = ref<string | null>(null);

// [BOTON PUBLICAR ENCUESTA]
const enviar = (): void => {
  // [VALIDACION] [CAMPO NOMBRE] respaldo por si se salta el minlength/maxlength del HTML
  const largo = nueva.nombre.trim().length;
  if (largo < NOMBRE_MIN || largo > NOMBRE_MAX) {
    errorNombre.value = `El nombre debe tener entre ${NOMBRE_MIN} y ${NOMBRE_MAX} caracteres`;
    return; // no se publica la encuesta
  }
  errorNombre.value = null;

  emit('crear', {
    titulo: nueva.titulo.trim(),
    nombre: nueva.nombre.trim(), // [CAMPO NOMBRE] el backend lo vuelve a validar con Zod
    descripcion: nueva.descripcion.trim(),
    redes_permitidas: separarPorComas(nueva.redes),
    preguntas: nueva.preguntas.map((p) => ({ texto: p.texto.trim(), opciones: separarPorComas(p.opciones) })),
  });
  nueva.titulo = '';
  nueva.descripcion = '';
  nueva.redes = '';
  nueva.nombre = '';
  nueva.preguntas = [nuevaPregunta()];
};
</script>

<template>
  <!-- [FORMULARIO ENCUESTA] -->
  <form class="card form-card" @submit.prevent="enviar">
    <div class="form-header">
      <div class="header-icon">
        <Sparkles :size="20" />
      </div>
      <div>
        <h2 class="form-title">Crear Nueva Encuesta</h2>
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
      <!-- [CAMPO NOMBRE] entre 3 y 15 caracteres -->
      <div class="field-group">
        <label class="field-label" for="nombre">Nombre *</label>
        <input
          id="nombre"
          v-model.trim="nueva.nombre"
          class="input-text"
          :minlength="NOMBRE_MIN"
          :maxlength="NOMBRE_MAX"
          placeholder="Ej: Delegado 2026"
          required
        />
        <span class="field-hint">{{ nueva.nombre.length }}/{{ NOMBRE_MAX }} caracteres (minimo {{ NOMBRE_MIN }})</span>
        <!-- [MENSAJE ERROR] [CAMPO NOMBRE] -->
        <span v-if="errorNombre" class="field-error" role="alert">{{ errorNombre }}</span>
      </div>

      <!-- [CAMPO REDES PERMITIDAS] [CIDR] -->
      <div class="field-group">
        <label class="field-label" for="redes">
          <Network :size="14" />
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
              <Trash2 :size="15" />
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
        <Plus :size="16" />
        <span>Anadir otra pregunta</span>
      </button>
    </div>

    <!-- [BOTON PUBLICAR ENCUESTA] -->
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">
        <PlusCircle :size="17" />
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
  gap: 22px;
  background: #ffffff;
  border: 1px solid var(--border-color);
  margin-bottom: 32px;
}

.form-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.header-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-md);
  background-color: var(--primary-light);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.form-title {
  font-size: 1.25rem;
  margin: 0;
}

.form-subtitle {
  font-size: 0.84rem;
  color: var(--text-muted);
  margin: 2px 0 0 0;
}

.form-fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-main);
}

/* [ESTILOS] Preguntas */
.questions-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.section-top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title {
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.question-items {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.question-box {
  background-color: #f8fafc;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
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
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--primary);
}

.btn-icon-danger {
  background: transparent;
  border: none;
  color: var(--danger);
  cursor: pointer;
  padding: 4px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.btn-icon-danger:hover {
  background-color: var(--danger-light);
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
  font-size: 0.75rem;
  color: var(--text-light);
  font-weight: 500;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

/* [ESTILOS] [CAMPO REDES PERMITIDAS] */
.field-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* [MENSAJE ERROR] [CAMPO NOMBRE] */
.field-error {
  font-size: 0.8rem;
  color: var(--danger);
}

.field-hint {
  font-size: 0.75rem;
  color: var(--text-light);
}
</style>
