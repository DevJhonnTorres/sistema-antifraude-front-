<script setup>
import { ref, onMounted } from 'vue'
import FormularioEncuesta from '../components/FormularioEncuesta.vue'
import ResultadosEncuesta from '../components/ResultadosEncuesta.vue'
import {
  loginAdmin, guardarToken, leerToken, borrarToken, mensajeError,
  getEncuestasAdmin, crearEncuesta, cambiarEstado, eliminarEncuesta,
  getResultados, getAuditoria,
} from '../services/api.js'

// vista de admin: primero pide la clave; despues muestra el panel
const entrado = ref(false)
const clave = ref('')
const error = ref('')

const encuestas = ref([])
const resultados = ref(null)
const auditoria = ref([])

async function entrar(){
  error.value = ''
  try{
    const { token } = await loginAdmin(clave.value)
    guardarToken(token)
    entrado.value = true
    clave.value = ''
    await cargarTodo()
  }catch(e){
    error.value = mensajeError(e)
  }
}

function salir(){
  borrarToken()
  entrado.value = false
}

async function cargarTodo(){
  try{
    encuestas.value = await getEncuestasAdmin()
    auditoria.value = await getAuditoria()
  }catch(e){
    error.value = mensajeError(e)
    // si el token venció, el backend responde 401: volvemos al login
    if(e?.response?.status === 401) salir()
  }
}

async function crear(datos){
  error.value = ''
  try{
    await crearEncuesta(datos)
    await cargarTodo()
  }catch(e){
    error.value = mensajeError(e)
  }
}

async function alternar(encuesta){
  error.value = ''
  try{
    await cambiarEstado(encuesta.id, !encuesta.activa)
    await cargarTodo()
  }catch(e){
    error.value = mensajeError(e)
  }
}

async function borrar(encuesta){
  if(!confirm(`¿Eliminar la encuesta "${encuesta.titulo}"?`)) return
  error.value = ''
  try{
    await eliminarEncuesta(encuesta.id)
    resultados.value = null
    await cargarTodo()
  }catch(e){
    error.value = mensajeError(e)
  }
}

async function verResultados(encuesta){
  error.value = ''
  try{
    resultados.value = await getResultados(encuesta.id)
  }catch(e){
    error.value = mensajeError(e)
  }
}

// si ya habia un token guardado en esta pestana, entramos directo
onMounted(async () => {
  if(leerToken()){
    entrado.value = true
    await cargarTodo()
  }
})
</script>

<template>
  <div>
    <h1>Administración</h1>

    <!-- login -->
    <form v-if="!entrado" @submit.prevent="entrar" class="caja login">
      <input type="password" v-model="clave" placeholder="Clave de admin" required />
      <button type="submit">Entrar</button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>

    <!-- panel -->
    <div v-else>
      <button type="button" @click="salir">Salir</button>
      <p v-if="error" class="error">{{ error }}</p>

      <FormularioEncuesta @crear="crear" />

      <h2>Encuestas</h2>
      <div class="tabla">
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Estado</th>
              <th>Preguntas</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="encuesta in encuestas" :key="encuesta.id">
              <td>{{ encuesta.titulo }}</td>
              <td>{{ encuesta.activa ? 'Activa' : 'Cerrada' }}</td>
              <td>{{ encuesta.preguntas.length }}</td>
              <td>
                <button type="button" @click="alternar(encuesta)">{{ encuesta.activa ? 'Cerrar' : 'Abrir' }}</button>
                <button type="button" @click="verResultados(encuesta)">Resultados</button>
                <button type="button" class="rojo" @click="borrar(encuesta)">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ResultadosEncuesta v-if="resultados" :resultados="resultados" />

      <h2>Auditoría</h2>
      <div class="tabla">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Acción</th>
              <th>Actor</th>
              <th>Resultado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="registro in auditoria" :key="registro.id">
              <td>{{ new Date(registro.created_at).toLocaleString() }}</td>
              <td>{{ registro.accion }}</td>
              <td>{{ registro.actor }}</td>
              <td>{{ registro.resultado }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* el login no ocupa todo el ancho en pantallas grandes */
.login{
  max-width: 400px;
}
</style>
