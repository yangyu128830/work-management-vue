import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'
import AttendanceRecord from '../views/AttendanceRecord.vue'
import PersonalCenter from '../views/PersonalCenter.vue'
import AttendanceStatistics from '../views/AttendanceStatistics.vue'
import ExceptionApplication from '../views/ExceptionApplication.vue'

const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/login', name: 'Login', component: Login },
  { path: '/dashboard', name: 'Dashboard', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/record', name: 'AttendanceRecord', component: AttendanceRecord, meta: { requiresAuth: true } },
  { path: '/personal', name: 'PersonalCenter', component: PersonalCenter, meta: { requiresAuth: true } },
  { path: '/statistics', name: 'AttendanceStatistics', component: AttendanceStatistics, meta: { requiresAuth: true } },
  { path: '/exception', name: 'ExceptionApplication', component: ExceptionApplication, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  if (to.meta.requiresAuth && !isLoggedIn) {
    next('/login')
  } else {
    next()
  }
})

export default router