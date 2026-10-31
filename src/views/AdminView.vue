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
    <!-- login -->
    <form v-if="!entrado" @submit.prevent="entrar" class="tarjeta login">
      <h1>Administración</h1>
      <p class="texto-suave">Acceso restringido. Ingresa la clave de admin.</p>
      <div class="campos">
        <input type="password" v-model="clave" placeholder="Clave de admin" autocomplete="current-password" required />
      </div>
      <button type="submit" class="boton entrar">Entrar</button>
      <p v-if="error" class="mensaje-error">{{ error }}</p>
    </form>

    <!-- panel -->
    <div v-else>
      <div class="cabecera">
        <h1>Administración</h1>
        <button type="button" class="boton boton-linea" @click="salir">Salir</button>
      </div>
      <p v-if="error" class="mensaje-error">{{ error }}</p>

      <FormularioEncuesta @crear="crear" />

      <section class="tarjeta">
        <h2>Encuestas</h2>
        <p v-if="encuestas.length === 0" class="mensaje">Todavía no hay encuestas.</p>
        <!-- data-etiqueta: en celular cada fila se muestra como tarjeta con estos nombres -->
        <table v-else class="tabla">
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
              <td data-etiqueta="Título">{{ encuesta.titulo }}</td>
              <td data-etiqueta="Estado">
                <span class="estado" :class="encuesta.activa ? 'estado-activa' : 'estado-cerrada'">
                  {{ encuesta.activa ? 'Activa' : 'Cerrada' }}
                </span>
              </td>
              <td data-etiqueta="Preguntas">{{ encuesta.preguntas.length }}</td>
              <td data-etiqueta="Acciones">
                <div class="acciones">
                  <button type="button" class="boton boton-linea boton-chico" @click="alternar(encuesta)">{{ encuesta.activa ? 'Cerrar' : 'Abrir' }}</button>
                  <button type="button" class="boton boton-chico" @click="verResultados(encuesta)">Resultados</button>
                  <button type="button" class="boton boton-peligro boton-chico" @click="borrar(encuesta)">Eliminar</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <ResultadosEncuesta v-if="resultados" :resultados="resultados" />

      <section class="tarjeta">
        <h2>Auditoría</h2>
        <p v-if="auditoria.length === 0" class="mensaje">Sin registros.</p>
        <table v-else class="tabla">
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
              <td data-etiqueta="Fecha" class="texto-suave">{{ new Date(registro.created_at).toLocaleString() }}</td>
              <td data-etiqueta="Acción">{{ registro.accion }}</td>
              <td data-etiqueta="Actor">{{ registro.actor }}</td>
              <td data-etiqueta="Resultado">
                <span class="estado" :class="registro.resultado === 'ok' ? 'estado-activa' : 'estado-rechazado'">
                  {{ registro.resultado }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* login centrado y angosto */
.login{
  max-width: 420px;
  margin: clamp(20px, 8vh, 80px) auto 0;
}

.entrar{
  width: 100%;
  margin-bottom: 12px;
}

/* titulo y boton de salir en la misma linea */
.cabecera{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.cabecera h1{
  margin: 0;
}
</style>
