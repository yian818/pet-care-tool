import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PetsView from '../views/PetsView.vue'
import CheckinView from '../views/CheckinView.vue'
import HistoryView from '../views/HistoryView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: '首页' }
  },
  {
    path: '/pets',
    name: 'pets',
    component: PetsView,
    meta: { title: '宠物管理' }
  },
  {
    path: '/checkin',
    name: 'checkin',
    component: CheckinView,
    meta: { title: '日常打卡' }
  },
  {
    path: '/history',
    name: 'history',
    component: HistoryView,
    meta: { title: '历史记录' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = `宠物日常护理打卡工具 - ${to.meta.title}`
  next()
})

export default router
