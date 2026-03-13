import Homepage from '../pages/Homepage.vue'
import AnalysisResult from '../pages/AnalysisResult.vue'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
    path: '/',      
    name: 'home',     
    component: Homepage
    },
    {
      path: '/result',
      name: 'analysis result',
      component: AnalysisResult
    }
  ],
})

export default router
