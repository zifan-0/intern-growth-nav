import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/store'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '首页概览', requiresAuth: true }
  },
  {
    path: '/sop',
    name: 'SOP',
    component: () => import('@/views/SOPManage.vue'),
    meta: { title: '带教业务经验总结', requiresAuth: true }
  },
  {
    path: '/discussion',
    name: 'Discussion',
    component: () => import('@/views/Discussion.vue'),
    meta: { title: '实习生讨论区', requiresAuth: true }
  },
  {
    path: '/survey',
    name: 'Survey',
    component: () => import('@/views/SurveySystem.vue'),
    meta: { title: '问卷反馈系统', requiresAuth: true }
  },
  {
    path: '/hrbp',
    name: 'HRBP',
    component: () => import('@/views/HRBPDashboard.vue'),
    meta: { title: 'HRBP管理端', requiresAuth: true }
  },
  {
    path: '/intern-manage',
    name: 'InternManage',
    component: () => import('@/views/InternManage.vue'),
    meta: { title: '管理实习生', requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 路由守卫：未登录时跳转到登录页
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  // 已登录的用户访问登录页，直接跳走
  if (to.path === '/login') {
    if (userStore.isLoggedIn) {
      next('/dashboard')
    } else {
      next()
    }
  } else if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    // 未登录访问需要认证的页面，跳到 login（App.vue 会显示 Login 组件）
    next('/login')
  } else {
    next()
  }
})

export default router
