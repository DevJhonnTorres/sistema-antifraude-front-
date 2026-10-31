<script setup>
import { ref, onMounted } from 'vue'
import { getEncuestas, mensajeError } from '../services/api.js'

// vista de votante: lista de encuestas activas
const encuestas = ref([])
const cargando = ref(true)
const error = ref('')

async function cargarEncuestas(){
  try{
    encuestas.value = await getEncuestas()
  }catch(e){
    error.value = mensajeError(e)
  }finally{
    cargando.value = false
  }
}

onMounted(cargarEncuestas)
</script>

<template>
  <div>
    <h1>Encuestas activas</h1>

    <p v-if="cargando">Cargando encuestas...</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="encuestas.length === 0">No hay encuestas activas por ahora.</p>

    <div v-else>
      <div v-for="encuesta in encuestas" :key="encuesta.id" class="caja">
        <h2>{{ encuesta.titulo }}</h2>
        <p>{{ encuesta.descripcion }}</p>
        <p>Preguntas: {{ encuesta.preguntas.length }}</p>
        <RouterLink :to="`/votar/${encuesta.id}`" class="boton">Votar</RouterLink>
      </div>
    </div>
  </div>
</template>
