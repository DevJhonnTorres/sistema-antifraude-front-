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
  <form @submit.prevent="enviar" class="caja">
    <h2>Nueva encuesta</h2>
    <input v-model="nueva.titulo" placeholder="Titulo" required />
    <input v-model="nueva.descripcion" placeholder="Descripcion" />

    <fieldset v-for="(pregunta, indice) in nueva.preguntas" :key="indice">
      <legend>Pregunta {{ indice + 1 }}</legend>
      <input v-model="pregunta.texto" placeholder="Texto de la pregunta" required />
      <input v-model="pregunta.opciones" placeholder="Opciones separadas por coma (ej: Si, No)" required />
      <button type="button" class="rojo" @click="quitarPregunta(indice)" v-if="nueva.preguntas.length > 1">Quitar</button>
    </fieldset>

    <button type="button" @click="agregarPregunta">Agregar pregunta</button>
    <button type="submit">Crear encuesta</button>
  </form>
</template>
