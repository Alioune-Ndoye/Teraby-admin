import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/',           redirect: '/dashboard' },
  { path: '/dashboard',  component: () => import('../views/Dashboard.vue'),  meta: { title: 'Vue d\'ensemble' } },
  { path: '/bookings',   component: () => import('../views/Bookings.vue'),   meta: { title: 'Réservations' } },
  { path: '/schedule',   component: () => import('../views/Schedule.vue'),   meta: { title: 'Planning' } },
  { path: '/gallery',    component: () => import('../views/Gallery.vue'),    meta: { title: 'Galerie' } },
  { path: '/team',       component: () => import('../views/Team.vue'),       meta: { title: 'Équipe' } },
  { path: '/service-backgrounds', component: () => import('../views/ServiceBackgrounds.vue'), meta: { title: 'Fonds de Services' } },
  { path: '/agents',     component: () => import('../views/Agents.vue'),     meta: { title: 'Agents IA' } },
  { path: '/settings',   component: () => import('../views/Settings.vue'),   meta: { title: 'Paramètres' } },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
