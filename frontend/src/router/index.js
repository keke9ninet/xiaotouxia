import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/ProjectSquare.vue'),
  },
  {
    path: '/project/:id',
    name: 'project-detail',
    component: () => import('@/views/ProjectDetail.vue'),
  },
  {
    path: '/publish',
    name: 'publish-project',
    component: () => import('@/views/PublishProject.vue'),
    meta: { requiresAuth: true, role: 'project' },
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/PersonalCenter.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/Login.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
