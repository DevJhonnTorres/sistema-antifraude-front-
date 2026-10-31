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
  <div class="votar">
    <RouterLink to="/" class="volver">← Encuestas</RouterLink>

    <p v-if="cargando" class="mensaje">Cargando encuesta...</p>
    <p v-else-if="error && !encuesta" class="mensaje-error">{{ error }}</p>

    <div v-else-if="enviado" class="tarjeta gracias">
      <h1>¡Gracias por votar!</h1>
      <p>Tu voto quedó registrado.</p>
      <RouterLink to="/" class="boton">Volver a las encuestas</RouterLink>
    </div>

    <form v-else @submit.prevent="enviarVoto">
      <h1>{{ encuesta.titulo }}</h1>
      <p class="texto-suave">{{ encuesta.descripcion }}</p>

      <fieldset v-for="(pregunta, i) in encuesta.preguntas" :key="pregunta.id" class="tarjeta pregunta">
        <legend><span class="numero">{{ String(i + 1).padStart(2, '0') }}</span> {{ pregunta.texto }}</legend>
        <!-- cada opcion es un boton grande: mas facil de tocar en celular -->
        <div class="opciones">
          <label v-for="opcion in pregunta.opciones" :key="opcion" class="opcion">
            <input type="radio" :name="pregunta.id" :value="opcion" v-model="respuestas[pregunta.id]" required />
            <span>{{ opcion }}</span>
          </label>
        </div>
      </fieldset>

      <p v-if="error" class="mensaje-error">{{ error }}</p>
      <button type="submit" class="boton enviar">Enviar voto</button>
    </form>
  </div>
</template>

<style scoped>
.votar{
  max-width: 720px;
  margin: 0 auto;
}

.volver{
  display: inline-block;
  margin-bottom: 20px;
  font-size: 0.85rem;
  text-decoration: none;
  color: var(--texto-suave);
}

.volver:hover{
  color: var(--verde);
}

.pregunta{
  padding-top: 20px;
}

/* la leyenda va dentro de la tarjeta, no sobre el borde */
.pregunta legend{
  float: left;
  width: 100%;
  padding: 0;
  margin-bottom: 14px;
  color: var(--texto);
}

.numero{
  color: var(--verde);
  font-family: var(--fuente-titulo);
  margin-right: 6px;
}

.opciones{
  clear: both;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 160px), 1fr));
  gap: 10px;
}

.opcion{
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--borde);
  background-color: rgba(0, 0, 0, 0.35);
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s, box-shadow 0.2s;
}

.opcion:hover{
  border-color: var(--verde-suave);
}

.opcion input{
  accent-color: var(--verde);
  width: 18px;
  height: 18px;
  margin: 0;
}

/* opcion elegida: brilla en verde */
.opcion:has(input:checked){
  border-color: var(--verde);
  background-color: rgba(0, 255, 156, 0.1);
  box-shadow: 0 0 14px var(--verde-brillo);
  color: var(--verde);
}

.opcion:has(input:focus-visible){
  outline: 2px solid var(--cian);
  outline-offset: 2px;
}

.enviar{
  width: 100%;
  padding: 14px;
  font-size: 0.95rem;
}

.gracias{
  text-align: center;
  padding: 40px 20px;
}

/* en pantallas grandes el boton de enviar no ocupa todo el ancho */
@media (min-width: 641px){
  .enviar{
    width: auto;
    min-width: 240px;
  }
}
</style>
