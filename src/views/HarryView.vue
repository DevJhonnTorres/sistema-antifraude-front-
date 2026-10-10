<script setup>
import { ref, onMounted } from 'vue'
import Tarjeta from '../components/Tarjeta.vue'
import { getPersonajes } from '../services/api.js'

const personajes = ref([])
const cargando = ref(true)
const error = ref(false)

// la API devuelve especie y sangre en ingles; se traducen para mostrarlas en español
const especies = {
  'human': 'Humano',
  'half-giant': 'Semigigante',
  'werewolf': 'Hombre lobo',
  'cat': 'Gato',
}

const sangres = {
  'pure-blood': 'Sangre pura',
  'half-blood': 'Mestizo',
  'muggleborn': 'Nacido de muggles',
  'squib': 'Squib',
}

// arma las lineas de texto de la card con los campos que ya trae la API
// (si un campo viene vacio se muestra un texto por defecto)
function detallesDe(p){
  return [
    `Casa: ${p.house || 'Sin casa'}`,
    `Especie: ${especies[p.species] ?? p.species}`,
    `Sangre: ${sangres[p.ancestry] ?? 'Desconocida'}`,
    `Actor: ${p.actor || 'Desconocido'}`,
    `Patronus: ${p.patronus || 'Ninguno'}`,
    `¿Sobrevive?: ${p.alive ? 'Sí' : 'No'}`,
  ]
}

// todo sale de la API (via axios): nombre, imagen y detalles de cada personaje con imagen
async function cargarPersonajes(){
  try{
    const lista = await getPersonajes()

    personajes.value = lista
      .filter((p) => p.image !== '')
      .map((p) => ({
        ...p,
        detalles: detallesDe(p),
      }))
  }catch(e){
    console.error('este es el error:', e)
    error.value = true
  }finally{
    cargando.value = false
  }
}

onMounted(cargarPersonajes)
</script>

<template>
  <div class="harry">
    <h1>Harry Potter</h1>

    <p v-if="cargando" class="mensaje">Cargando personajes...</p>
    <!-- sin esto la pagina se queda vacia y no se sabe por que -->
    <p v-else-if="error" class="mensaje">
      No se pudieron cargar los personajes. Revisa tu conexion a internet.
    </p>

    <!-- cada personaje se envia a la card por props -->
    <div v-else class="contenedor-card">
      <Tarjeta
        v-for="p in personajes"
        :key="p.id"
        :imagen="p.image"
        :nombre="p.name"
        :detalles="p.detalles"
        altura-imagen="250px"
      />
    </div>
  </div>
</template>

<style scoped>
/* fondo de la vista */
.harry{
  font-family: Arial, sans-serif;
  padding: 20px;
  /* cielo nocturno morado con puntos de luz (estrellas) hechos con radial-gradient */
  background-image:
    radial-gradient(2px 2px at 20px 30px, white, transparent),
    radial-gradient(2px 2px at 90px 90px, white, transparent),
    radial-gradient(1px 1px at 130px 40px, white, transparent),
    radial-gradient(2px 2px at 160px 120px, white, transparent),
    radial-gradient(1px 1px at 60px 150px, white, transparent),
    linear-gradient(180deg, #0f0c29, #302b63, #24243e);
  /* las 5 estrellas se repiten cada 200px; el degradado (ultima capa) se estira una sola vez */
  background-size: 200px 200px, 200px 200px, 200px 200px, 200px 200px, 200px 200px, 100% 100%;
  background-repeat: repeat, repeat, repeat, repeat, repeat, no-repeat;
  background-color: #24243e;
  min-height: 100%;            /* el cielo cubre toda la pantalla aunque haya pocas cards */
  box-sizing: border-box;
  animation: estrellasMoviendose 40s linear infinite;
}

/* desplaza las estrellas en diagonal poco a poco; el degradado (ultima posicion) se queda quieto */
@keyframes estrellasMoviendose{
  0%{ background-position: 0 0, 0 0, 0 0, 0 0, 0 0, 0 0; }
  100%{ background-position: 400px 400px, 400px 400px, 400px 400px, 400px 400px, 400px 400px, 0 0; }
}

/* titulo centrado, blanco para que resalte sobre el fondo oscuro */
h1{
  color: #ffffff;
  text-align: center;
}

/* contenedor de las cards en 4 columnas */
.contenedor-card{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* mensaje de carga o de error */
.mensaje{
  color: #ffffff;
  text-align: center;
  line-height: 1.6;
}

/* en pantallas pequenas se muestran solo 2 columnas */
@media (max-width: 768px){
  .contenedor-card{
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
