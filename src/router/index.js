import { createRouter, createWebHistory } from 'vue-router'
import HarryView from '../views/HarryView.vue'
import CartasView from '../views/CartasView.vue'
import PerfilView from '../views/PerfilView.vue'

// cada ruta es una vista; el layout muestra la vista activa en su <RouterView>
const routes = [
  { path: '/', redirect: '/harry' },
  { path: '/harry', name: 'Harry', component: HarryView },
  { path: '/tl', name: 'TL', component: CartasView },
  { path: '/perfil', name: 'P', component: PerfilView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
