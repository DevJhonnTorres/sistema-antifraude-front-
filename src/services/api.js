import axios from 'axios'

// instancia de axios apuntando a nuestro backend (sistema-antifraude-backend)
// en desarrollo Vite redirige /api a http://localhost:3000 (ver vite.config.js)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
})

// axios ya convierte la respuesta a JSON: los datos vienen en "data"
// el backend consulta la API de Harry Potter y guarda la respuesta en cache
export async function getPersonajes(){
  const { data } = await api.get('/personajes')
  return data
}

export async function getCartas(){
  const { data } = await api.get('/cartas')
  return data
}

export async function getPerfil(){
  const { data } = await api.get('/perfil')
  return data
}
