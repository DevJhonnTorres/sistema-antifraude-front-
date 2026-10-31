<script setup>
import { reactive } from 'vue'

// formulario para crear una encuesta: el admin escribe las opciones separadas por coma
const emit = defineEmits(['crear'])

const nueva = reactive({ titulo: '', descripcion: '', preguntas: [{ texto: '', opciones: '' }] })

const agregarPregunta = () => nueva.preguntas.push({ texto: '', opciones: '' })

const quitarPregunta = (indice) => nueva.preguntas.splice(indice, 1)

function enviar(){
  // convierte el texto de opciones en una lista
  emit('crear', {
    titulo: nueva.titulo,
    descripcion: nueva.descripcion,
    preguntas: nueva.preguntas.map((p) => ({
      texto: p.texto,
      opciones: p.opciones.split(',').map((o) => o.trim()).filter(Boolean),
    })),
  })
}
</script>

<template>
  <form @submit.prevent="enviar" class="tarjeta">
    <h2>Nueva encuesta</h2>
    <div class="campos">
      <input v-model="nueva.titulo" placeholder="Titulo" required />
      <input v-model="nueva.descripcion" placeholder="Descripcion" />
    </div>

    <fieldset v-for="(pregunta, indice) in nueva.preguntas" :key="indice">
      <legend>Pregunta {{ indice + 1 }}</legend>
      <div class="campos">
        <input v-model="pregunta.texto" placeholder="Texto de la pregunta" required />
        <input v-model="pregunta.opciones" placeholder="Opciones separadas por coma (ej: Si, No)" required />
      </div>
      <button type="button" class="boton boton-peligro boton-chico" @click="quitarPregunta(indice)" v-if="nueva.preguntas.length > 1">Quitar</button>
    </fieldset>

    <div class="acciones">
      <button type="button" class="boton boton-linea" @click="agregarPregunta">+ Agregar pregunta</button>
      <button type="submit" class="boton">Crear encuesta</button>
    </div>
  </form>
</template>

<style scoped>
/* en celular los botones ocupan todo el ancho */
@media (max-width: 480px){
  .acciones .boton{
    flex: 1 1 100%;
  }
}
</style>
