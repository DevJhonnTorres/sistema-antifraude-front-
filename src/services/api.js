import axios from 'axios'

// instancia de axios con la url base de la API de Harry Potter
const api = axios.create({
  baseURL: 'https://hp-api.onrender.com/api',
  timeout: 15000,
})

// axios ya convierte la respuesta a JSON: los datos vienen en "data"
export async function getPersonajes(){
  const { data } = await api.get('/characters')
  return data
}

// las cartas estan en public/data/cartas.json; Vite las sirve en /data/cartas.json
export async function getCartas(){
  const { data } = await axios.get('/data/cartas.json')
  return data
}
