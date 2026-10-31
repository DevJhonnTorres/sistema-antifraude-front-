<script setup>
// muestra el conteo de votos de una encuesta (lo recibe ya cargado desde AdminView)
const props = defineProps({ resultados: { type: Object, required: true } })

// porcentaje de una opcion sobre el total de votos (0 si aun no hay votos)
const porcentaje = (votos) => (props.resultados.total_votos ? Math.round((votos / props.resultados.total_votos) * 100) : 0)
</script>

<template>
  <section class="tarjeta">
    <h2>Resultados: {{ resultados.titulo }}</h2>
    <p class="texto-suave">Total de votos: <strong class="total">{{ resultados.total_votos }}</strong></p>

    <div v-for="pregunta in resultados.preguntas" :key="pregunta.id" class="pregunta">
      <h3>{{ pregunta.texto }}</h3>
      <!-- cada opcion con una barra que se llena segun su porcentaje -->
      <div v-for="(votos, opcion) in pregunta.conteo" :key="opcion" class="fila">
        <div class="etiqueta">
          <span>{{ opcion }}</span>
          <span class="texto-suave">{{ votos }} · {{ porcentaje(votos) }}%</span>
        </div>
        <div class="barra">
          <div class="relleno" :style="{ width: `${porcentaje(votos)}%` }"></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.total{
  color: var(--verde);
}

.pregunta + .pregunta{
  margin-top: 20px;
}

.fila{
  margin-bottom: 10px;
}

.etiqueta{
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.9rem;
  margin-bottom: 4px;
}

.barra{
  height: 10px;
  background-color: rgba(0, 0, 0, 0.5);
  border: 1px solid var(--borde);
}

.relleno{
  height: 100%;
  background: linear-gradient(90deg, var(--verde-suave), var(--verde));
  box-shadow: 0 0 10px var(--verde-brillo);
  transition: width 0.6s ease;
}
</style>
