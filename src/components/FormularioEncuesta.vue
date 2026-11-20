<script setup lang="ts">
// =====================================================================
// [FORMULARIO ENCUESTA] [COMPONENTE] Crear una encuesta nueva (admin)
// Emite "crear" con los datos ya limpios; la validacion final la hace el backend (Zod).
// QUE HACE: formulario con titulo, descripcion, nombre, redes permitidas (CIDR) y
//   una lista editable de preguntas con sus opciones.
// COMO FUNCIONA:
//   1. El estado del formulario vive en el objeto reactivo "nueva" (opciones y redes
//      se escriben como texto separado por comas).
//   2. Al enviar, enviar() valida el nombre (3 a 15 caracteres), convierte los textos
//      en listas (separarPorComas) y emite el evento "crear" con un NuevaEncuesta.
//   3. El padre (AdminView.vue) recibe el evento y llama admin.crear() -> POST /api/admin/encuestas.
//      Este componente NO llama a la API ni muestra el error del servidor: eso sale en
//      el [MENSAJE ERROR] de AdminView. Aqui solo se muestra el error local del nombre.
//   4. No tiene estados cargando/vacio: siempre esta listo para escribir.
// QUIEN LO USA: src/views/AdminView.vue (<FormularioEncuesta v-if="mostrarFormulario" @crear="crear" />).
// SI QUIERES CAMBIAR ALGO:
//   - Para cambiar el texto/el boton X -> busca <!-- [BOTON X] --> en la plantilla
//     (por ejemplo [BOTON PUBLICAR ENCUESTA], [BOTON AGREGAR PREGUNTA]).
//   - Para agregar un campo nuevo -> plantilla aqui (un bloque como [CAMPO NOMBRE]) + "nueva" y
//     el emit en enviar() + NuevaEncuesta en src/types/api.ts + backend (crearEncuestaSchema en
//     schemas/index.ts, repositorio encuestas.repository.ts, migracion en backend/migrations).
//     Ejemplo real: el campo nombre (migracion 002_nombre_encuesta.sql). Ver GUIA-DE-CAMBIOS.md.
//   - Para cambiar colores/espaciado -> bloque /* [ESTILOS] */ abajo o variables en src/style.css.
// =====================================================================
import { reactive, ref } from 'vue';
import { Network, Plus, PlusCircle, Sparkles, Trash2 } from 'lucide-vue-next';
import type { NuevaEncuesta } from '../types/api';

/** [PREGUNTAS] PreguntaFormulario: forma de una pregunta mientras se edita (las opciones son UN texto con comas; se separan al enviar). */
interface PreguntaFormulario {
  texto: string;
  opciones: string; // texto separado por comas
}

/** [FORMULARIO ENCUESTA] emit: unico evento del componente, "crear", con los datos listos para la API. Lo recibe AdminView.vue. */
const emit = defineEmits<{ crear: [datos: NuevaEncuesta] }>();

/** [PREGUNTAS] nuevaPregunta: crea una pregunta en blanco. SI QUIERES CAMBIAR: las opciones por defecto ('Si, No') con el parametro. */
const nuevaPregunta = (opciones = 'Si, No'): PreguntaFormulario => ({ texto: '', opciones });

/**
 * [FORMULARIO ENCUESTA] nueva: estado de todos los campos del formulario.
 * COMO FUNCIONA: cada input de la plantilla hace v-model contra un campo de este objeto; enviar() lo limpia al terminar.
 * SI QUIERES CAMBIAR: para un campo nuevo agrega aqui su valor inicial (ej. ubicacion: '') y su input en la plantilla.
 */
const nueva = reactive({
  titulo: '',
  descripcion: '',
  nombre: '',
  redes: '', // [CIDR] texto separado por comas
  preguntas: [nuevaPregunta()] as PreguntaFormulario[],
});

/**
 * [VALIDACION] separarPorComas: convierte "a, b, c" en ['a', 'b', 'c'] (recorta espacios y descarta vacios).
 * COMO FUNCIONA: se usa para las opciones de cada pregunta, para las redes CIDR y para la [VISTA PREVIA OPCIONES].
 */
const separarPorComas = (texto: string): string[] =>
  texto
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

/** [BOTON AGREGAR PREGUNTA] agregarPregunta: anade una pregunta nueva al final de la lista (con opciones de ejemplo). */
const agregarPregunta = (): void => {
  nueva.preguntas.push(nuevaPregunta('Opcion 1, Opcion 2'));
};

/** [BOTON ELIMINAR PREGUNTA] quitarPregunta: borra la pregunta en la posicion "indice"; siempre deja al menos una. */
const quitarPregunta = (indice: number): void => {
  if (nueva.preguntas.length > 1) nueva.preguntas.splice(indice, 1);
};

/** [VALIDACION] [CAMPO NOMBRE] NOMBRE_MIN / NOMBRE_MAX: limites de largo del nombre. SI QUIERES CAMBIAR: deben coincidir con crearEncuestaSchema (backend/src/schemas/index.ts) y el check de la migracion 002. */
const NOMBRE_MIN = 3;
const NOMBRE_MAX = 15;
/** [MENSAJE ERROR] [CAMPO NOMBRE] errorNombre: texto de error local si el nombre no cumple el largo; null = sin error. */
const errorNombre = ref<string | null>(null);

/**
 * [BOTON PUBLICAR ENCUESTA] enviar: se ejecuta al enviar el formulario.
 * COMO FUNCIONA: 1) valida el largo del nombre (si falla muestra errorNombre y NO emite);
 *   2) emite "crear" con titulo, nombre, descripcion, redes_permitidas (lista) y preguntas (con opciones en lista);
 *   3) limpia el formulario para una nueva encuesta.
 * SI QUIERES CAMBIAR: el objeto que se emite es el "contrato" con la API (NuevaEncuesta en src/types/api.ts);
 *   si agregas un campo, tambien debe agregarse aqui.
 */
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
  <!-- [FORMULARIO ENCUESTA] al enviarse (@submit.prevent) llama enviar() sin recargar la pagina -->
  <form class="card form-card" @submit.prevent="enviar">
    <!-- [ENCABEZADO VISTA] icono + titulo "Crear Nueva Encuesta" + subtitulo. Para cambiar los textos edita el <h2> y el <p>. -->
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
      <!-- [CAMPO TITULO] v-model = nueva.titulo (obligatorio, maximo 200 caracteres como en el backend) -->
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

      <!-- [CAMPO DESCRIPCION] v-model = nueva.descripcion (opcional, maximo 1000 caracteres) -->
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
      <!-- [CAMPO NOMBRE] entre 3 y 15 caracteres. v-model.trim = nueva.nombre; minlength/maxlength vienen de NOMBRE_MIN/NOMBRE_MAX.
           Es el ejemplo real de "campo nuevo": copia este bloque para agregar otro campo (ver GUIA-DE-CAMBIOS.md). -->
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

      <!-- [CAMPO REDES PERMITIDAS] [CIDR] v-model = nueva.redes (texto con comas, ej: 192.168.1.0/24, 10.0.0.0/8). Vacio = cualquier red.
           El backend valida cada CIDR (backend/src/utils/cidr.ts); si es invalido responde 400 y sale en el [MENSAJE ERROR] del panel. -->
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

    <!-- [PREGUNTAS] lista editable: una caja por pregunta (nueva.preguntas), con contador, enunciado, opciones y vista previa. -->
    <div class="questions-section">
      <div class="section-top">
        <span class="section-title">Preguntas de la Encuesta</span>
        <span class="badge badge-primary">{{ nueva.preguntas.length }}</span>
      </div>

      <div class="question-items">
        <div v-for="(pregunta, indice) in nueva.preguntas" :key="indice" class="question-box">
          <div class="box-top">
            <span class="box-number">Pregunta #{{ indice + 1 }}</span>
            <!-- [BOTON ELIMINAR PREGUNTA] icono de basura; al hacer clic llama quitarPregunta(indice). Solo se ve si hay mas de una pregunta. -->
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
            <!-- [CAMPO PREGUNTA] enunciado: v-model = pregunta.texto (obligatorio, maximo 300) -->
            <input
              v-model="pregunta.texto"
              class="input-text"
              maxlength="300"
              placeholder="Enunciado de la pregunta *"
              required
            />

            <div>
              <!-- [CAMPO OPCIONES] separadas por comas: v-model = pregunta.opciones. El backend exige al menos 2 opciones distintas por pregunta. -->
              <input
                v-model="pregunta.opciones"
                class="input-text"
                placeholder="Opciones separadas por comas (ej: Opcion A, Opcion B) *"
                required
              />

              <!-- [VISTA PREVIA OPCIONES] muestra como quedaran las opciones separadas (usa separarPorComas) -->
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

      <!-- [BOTON AGREGAR PREGUNTA] al hacer clic llama agregarPregunta(). Para cambiar el texto edita "Anadir otra pregunta". -->
      <button type="button" class="btn btn-secondary btn-sm" @click="agregarPregunta">
        <Plus :size="16" />
        <span>Anadir otra pregunta</span>
      </button>
    </div>

    <!-- [BOTON PUBLICAR ENCUESTA] type=submit: al hacer clic dispara el submit del formulario -> enviar(). Para cambiar el texto edita "Publicar Encuesta". -->
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">
        <PlusCircle :size="17" />
        <span>Publicar Encuesta</span>
      </button>
    </div>
  </form>
</template>

<style scoped>
/* [ESTILOS] [FORMULARIO ENCUESTA] tarjeta del formulario: .form-card (columna con borde), .form-header/.header-icon/.form-title/.form-subtitle
   (encabezado), .form-fields (campos generales), .field-group y .field-label (etiqueta + input). */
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

/* [ESTILOS] [PREGUNTAS] Preguntas: .questions-section, .section-top/.section-title (cabecera con contador), .question-box (caja de cada pregunta),
   .box-top/.box-number, .btn-icon-danger (basura roja), .box-inputs y .pills-preview (vista previa de opciones). .form-actions alinea el boton Publicar. */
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

/* [ESTILOS] [CAMPO REDES PERMITIDAS] la etiqueta con icono (Network) se alinea en una fila. */
.field-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* [MENSAJE ERROR] [CAMPO NOMBRE] .field-error (texto rojo del error local) y .field-hint (ayuda gris bajo el campo, ej. contador de caracteres). */
.field-error {
  font-size: 0.8rem;
  color: var(--danger);
}

.field-hint {
  font-size: 0.75rem;
  color: var(--text-light);
}
</style>
