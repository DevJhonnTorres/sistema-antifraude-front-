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
    <p class="texto-suave">Elige una encuesta y vota. Solo se permite un voto por encuesta.</p>

    <p v-if="cargando" class="mensaje">Cargando encuestas...</p>
    <p v-else-if="error" class="mensaje-error">{{ error }}</p>
    <p v-else-if="encuestas.length === 0" class="mensaje">No hay encuestas activas por ahora.</p>

    <!-- las tarjetas se acomodan solas: 1 columna en celular, 2 o 3 en pantallas grandes -->
    <ul v-else class="lista">
      <li v-for="encuesta in encuestas" :key="encuesta.id" class="tarjeta encuesta">
        <h2>{{ encuesta.titulo }}</h2>
        <p class="texto-suave">{{ encuesta.descripcion }}</p>
        <div class="pie-encuesta">
          <span class="estado estado-activa">{{ encuesta.preguntas.length }} preguntas</span>
          <RouterLink :to="`/votar/${encuesta.id}`" class="boton">Votar →</RouterLink>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.lista{
  list-style: none;
  padding: 0;
  margin: 24px 0 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: 20px;
}

/* la tarjeta llena su celda y deja el pie siempre abajo */
.encuesta{
  display: flex;
  flex-direction: column;
  margin: 0;
  transition: transform 0.2s, border-color 0.2s;
}

.encuesta:hover{
  transform: translateY(-3px);
  border-color: var(--verde-suave);
}

.encuesta p{
  flex: 1;
}

.pie-encuesta{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
