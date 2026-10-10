<script setup>
import { ref, onMounted } from 'vue'
import Tarjeta from '../components/Tarjeta.vue'
import { getCartas } from '../services/api.js'

const cartas = ref([])
const cargando = ref(true)
const error = ref(false)

// pide las cartas (public/data/cartas.json) con axios
async function cargarCartas(){
  try{
    cartas.value = await getCartas()
  }catch(e){
    console.error('este es el error:', e)
    error.value = true
  }finally{
    cargando.value = false
  }
}

onMounted(cargarCartas)
</script>

<template>
  <div class="tl">
    <h1>Cartas de Clash Royale</h1>

    <p v-if="cargando" class="mensaje">Cargando cartas...</p>
    <p v-else-if="error" class="mensaje">No se pudieron cargar las cartas.</p>

    <!-- cada carta se envia a la card por props -->
    <div v-else class="contenedor-cartas">
      <Tarjeta
        v-for="carta in cartas"
        :key="carta.id"
        :imagen="carta.imagen"
        :nombre="carta.nombre"
        :detalles="[`Elixir: ${carta.elixir}`, `${carta.rareza} - ${carta.tipo}`]"
      />
    </div>
  </div>
</template>

<style scoped>
/* fondo de la vista */
.tl{
  font-family: Arial, sans-serif;
  padding: 20px;
  min-height: 100%;
  box-sizing: border-box;
  background-color: #1e3a8a;   /* azul, el color de Clash Royale */
}

/* titulo centrado y blanco para que resalte sobre el azul */
h1{
  color: #ffffff;
  text-align: center;
}

/* contenedor de las cards en 4 columnas */
.contenedor-cartas{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* mensaje de carga o de error */
.mensaje{
  color: #ffffff;
  text-align: center;
}

/* en pantallas pequenas se muestran solo 2 columnas */
@media (max-width: 768px){
  .contenedor-cartas{
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
