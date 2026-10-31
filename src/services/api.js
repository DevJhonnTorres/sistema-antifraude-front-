import axios from 'axios'

// instancia de axios apuntando a nuestro backend (sistema-antifraude-backend)
// en desarrollo Vite redirige /api a http://localhost:3000 (ver vite.config.js)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
})

// el token de admin se guarda solo mientras la pestana esta abierta
const CLAVE_TOKEN = 'adminToken'

export function guardarToken(token){
  try{ sessionStorage.setItem(CLAVE_TOKEN, token) }catch(e){ /* sin almacenamiento: el admin tendra que volver a entrar */ }
}

export function leerToken(){
  try{ return sessionStorage.getItem(CLAVE_TOKEN) }catch(e){ return null }
}

export function borrarToken(){
  try{ sessionStorage.removeItem(CLAVE_TOKEN) }catch(e){ /* nada que borrar */ }
}

// cabecera con el token para las rutas de admin
const conToken = () => ({ headers: { Authorization: `Bearer ${leerToken()}` } })

// ----- votante -----
export async function getEncuestas(){
  const { data } = await api.get('/encuestas')
  return data
}

export async function getEncuesta(id){
  const { data } = await api.get(`/encuestas/${id}`)
  return data
}

// respuestas: [{ pregunta_id, opcion }]
export async function votar(id, votante_id, respuestas){
  const { data } = await api.post(`/encuestas/${id}/votar`, { votante_id, respuestas })
  return data
}

// ----- admin -----
export async function loginAdmin(password){
  const { data } = await api.post('/auth/admin', { password })
  return data
}

export async function getEncuestasAdmin(){
  const { data } = await api.get('/admin/encuestas', conToken())
  return data
}

export async function crearEncuesta(encuesta){
  const { data } = await api.post('/admin/encuestas', encuesta, conToken())
  return data
}

export async function cambiarEstado(id, activa){
  const { data } = await api.patch(`/admin/encuestas/${id}`, { activa }, conToken())
  return data
}

export async function eliminarEncuesta(id){
  await api.delete(`/admin/encuestas/${id}`, conToken())
}

export async function getResultados(id){
  const { data } = await api.get(`/admin/encuestas/${id}/resultados`, conToken())
  return data
}

export async function getAuditoria(){
  const { data } = await api.get('/admin/auditoria', conToken())
  return data
}

// mensaje claro para mostrar al usuario cuando la API responde con error
export function mensajeError(e){
  const mensaje = e?.response?.data?.error
  // si el error trae una pagina HTML (por ejemplo, la base de datos caida) no la mostramos tal cual
  if(!mensaje || mensaje.trim().startsWith('<')) return 'No se pudo conectar con el servidor'
  return mensaje
}
