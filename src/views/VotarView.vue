<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getEncuesta, votar, mensajeError } from '../services/api.js'
import { getVotanteId } from '../services/votante.js'

const props = defineProps({ id: { type: String, required: true } })

const encuesta = ref(null)
const cargando = ref(true)
const error = ref('')
const enviado = ref(false)

// respuestas[pregunta.id] = opcion elegida
const respuestas = reactive({})

async function cargarEncuesta(){
  try{
    encuesta.value = await getEncuesta(props.id)
  }catch(e){
    error.value = mensajeError(e)
  }finally{
    cargando.value = false
  }
}

// convierte las respuestas al formato del backend: [{ pregunta_id, opcion }]
async function enviarVoto(){
  error.value = ''
  const lista = encuesta.value.preguntas.map((p) => ({ pregunta_id: p.id, opcion: respuestas[p.id] }))
  try{
    await votar(props.id, getVotanteId(), lista)
    enviado.value = true
  }catch(e){
    error.value = mensajeError(e)
  }
}

onMounted(cargarEncuesta)
</script>

<template>
  <div>
    <p v-if="cargando">Cargando encuesta...</p>
    <p v-else-if="error && !encuesta" class="error">{{ error }}</p>

    <div v-else-if="enviado" class="caja">
      <h1>¡Gracias por votar!</h1>
      <p>Tu voto quedó registrado.</p>
      <RouterLink to="/" class="boton">Volver a las encuestas</RouterLink>
    </div>

    <form v-else @submit.prevent="enviarVoto">
      <h1>{{ encuesta.titulo }}</h1>
      <p>{{ encuesta.descripcion }}</p>

      <fieldset v-for="pregunta in encuesta.preguntas" :key="pregunta.id">
        <legend>{{ pregunta.texto }}</legend>
        <label v-for="opcion in pregunta.opciones" :key="opcion" class="opcion">
          <input type="radio" :name="pregunta.id" :value="opcion" v-model="respuestas[pregunta.id]" required />
          {{ opcion }}
        </label>
      </fieldset>

      <p v-if="error" class="error">{{ error }}</p>
      <button type="submit">Enviar voto</button>
    </form>
  </div>
</template>

<style scoped>
/* cada opcion en su propia linea para tocarla facil en celular */
.opcion{
  display: block;
  padding: 6px 0;
}
</style>
