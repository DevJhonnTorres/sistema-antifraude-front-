<script setup>
import { ref, onMounted } from 'vue'
import PerfilCard from '../components/PerfilCard.vue'
import { getPerfil } from '../services/api.js'

// la vista pide los datos al backend; el componente solo los muestra
const perfil = ref(null)
const cargando = ref(true)
const error = ref(false)

async function cargarPerfil(){
  try{
    perfil.value = await getPerfil()
  }catch(e){
    console.error('este es el error:', e)
    error.value = true
  }finally{
    cargando.value = false
  }
}

onMounted(cargarPerfil)
</script>

<template>
  <div class="p">
    <p v-if="cargando" class="mensaje">Cargando perfil...</p>
    <p v-else-if="error" class="mensaje">No se pudo cargar el perfil.</p>

    <!-- los datos del perfil se envian al componente por props -->
    <PerfilCard
      v-else
      :foto="perfil.foto"
      :sobre-mi="perfil.sobreMi"
      :educacion="perfil.educacion"
      :experiencia="perfil.experiencia"
    />
  </div>
</template>

<style scoped>
/* fondo de la vista */
.p{
  font-family: Arial, sans-serif;
  padding: 20px;
  min-height: 100%;
  box-sizing: border-box;
  background-color: #f4f4f4;   /* gris muy claro para que las secciones blancas resalten */
}

/* mensaje de carga o de error (texto oscuro porque el fondo es claro) */
.mensaje{
  color: #333333;
  text-align: center;
}
</style>
