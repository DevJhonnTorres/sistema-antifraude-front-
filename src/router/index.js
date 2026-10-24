import { createRouter, createWebHistory } from 'vue-router'
import EncuestasView from '../views/EncuestasView.vue'
import VotarView from '../views/VotarView.vue'
import AdminView from '../views/AdminView.vue'

// vista de votante: / (lista) y /votar/:id (formulario)
// vista de admin: /admin (entra con clave y administra)
const routes = [
  { path: '/', name: 'Encuestas', component: EncuestasView },
  { path: '/votar/:id', name: 'Votar', component: VotarView, props: true },
  { path: '/admin', name: 'Admin', component: AdminView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
