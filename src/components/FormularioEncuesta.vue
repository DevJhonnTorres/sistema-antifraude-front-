<script setup>
import { reactive, computed } from 'vue'
import { Plus, Trash2, Sparkles, PlusCircle } from 'lucide-vue-next'

const emit = defineEmits(['crear'])

const nueva = reactive({
  titulo: '',
  descripcion: '',
  preguntas: [{ texto: '', opciones: 'Sí, No' }],
})

const agregarPregunta = () => nueva.preguntas.push({ texto: '', opciones: 'Opción 1, Opción 2' })

const quitarPregunta = (indice) => {
  if (nueva.preguntas.length > 1) {
    nueva.preguntas.splice(indice, 1)
  }
}

function parsearOpciones(texto) {
  if (!texto) return []
  return texto.split(',').map((o) => o.trim()).filter(Boolean)
}

function enviar(){
  emit('crear', {
    titulo: nueva.titulo.trim(),
    descripcion: nueva.descripcion.trim(),
    preguntas: nueva.preguntas.map((p) => ({
      texto: p.texto.trim(),
      opciones: parsearOpciones(p.opciones),
    })),
  })

  // Limpiar tras enviar
  nueva.titulo = ''
  nueva.descripcion = ''
  nueva.preguntas = [{ texto: '', opciones: 'Sí, No' }]
}
</script>

<template>
  <form @submit.prevent="enviar" class="card form-card">
    <div class="form-header">
      <div class="header-icon">
        <Sparkles :size="20" />
      </div>
      <div>
        <h2 class="form-title">Crear Nueva Encuesta</h2>
        <p class="form-subtitle">Configura el título, preguntas y opciones para tus participantes.</p>
      </div>
    </div>

    <!-- Campos Generales -->
    <div class="form-fields">
      <div class="field-group">
        <label class="field-label">Título de la encuesta *</label>
        <input
          v-model="nueva.titulo"
          class="input-text"
          placeholder="Ej: Elección de Delegado Estudiantil 2026"
          required
        />
      </div>

      <div class="field-group">
        <label class="field-label">Descripción o Instrucciones</label>
        <input
          v-model="nueva.descripcion"
          class="input-text"
          placeholder="Ej: Por favor vota a conciencia. Un voto por estudiante."
        />
      </div>
    </div>

    <!-- Lista de Preguntas -->
    <div class="questions-section">
      <div class="section-top">
        <span class="section-title">Preguntas de la Encuesta</span>
        <span class="badge badge-primary">{{ nueva.preguntas.length }}</span>
      </div>

      <div class="question-items">
        <div
          v-for="(pregunta, indice) in nueva.preguntas"
          :key="indice"
          class="question-box"
        >
          <div class="box-top">
            <span class="box-number">Pregunta #{{ indice + 1 }}</span>
            <button
              type="button"
              class="btn-icon-danger"
              @click="quitarPregunta(indice)"
              v-if="nueva.preguntas.length > 1"
              title="Eliminar pregunta"
            >
              <Trash2 :size="15" />
            </button>
          </div>

          <div class="box-inputs">
            <input
              v-model="pregunta.texto"
              class="input-text"
              placeholder="Enunciado de la pregunta *"
              required
            />

            <div>
              <input
                v-model="pregunta.opciones"
                class="input-text"
                placeholder="Opciones separadas por comas (ej: Opción A, Opción B) *"
                required
              />

              <!-- Preview de opciones -->
              <div class="pills-preview" v-if="parsearOpciones(pregunta.opciones).length">
                <span class="preview-label">Vista previa:</span>
                <span
                  v-for="(opc, i) in parsearOpciones(pregunta.opciones)"
                  :key="i"
                  class="badge badge-muted"
                >
                  {{ opc }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button type="button" class="btn btn-secondary btn-sm" @click="agregarPregunta">
        <Plus :size="16" />
        <span>Añadir otra pregunta</span>
      </button>
    </div>

    <!-- Footer de acciones -->
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">
        <PlusCircle :size="17" />
        <span>Publicar Encuesta</span>
      </button>
    </div>
  </form>
</template>

<style scoped>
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

/* Preguntas */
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
</style>
