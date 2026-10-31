<script setup>
// muestra el conteo de votos de una encuesta (lo recibe ya cargado desde AdminView)
defineProps({ resultados: { type: Object, required: true } })
</script>

<template>
  <div class="caja">
    <h3>Resultados: {{ resultados.titulo }}</h3>
    <p>Total de votos: {{ resultados.total_votos }}</p>

    <div v-for="pregunta in resultados.preguntas" :key="pregunta.id">
      <strong>{{ pregunta.texto }}</strong>
      <ul>
        <li v-for="(votos, opcion) in pregunta.conteo" :key="opcion">
          {{ opcion }}: {{ votos }}
        </li>
      </ul>
    </div>
  </div>
</template>
