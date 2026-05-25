import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/views/layout/Layout.vue'),
    redirect: '/space',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'space',
        name: 'SpaceList',
        component: () => import('@/views/space/SpaceList.vue'),
        meta: { title: '空间管理', requiresAuth: true }
      },
      {
        path: 'item',
        name: 'ItemList',
        component: () => import('@/views/item/ItemList.vue'),
        meta: { title: '物品管理', requiresAuth: true }
      },
      {
        path: 'exchange',
        name: 'ExchangeActivity',
        component: () => import('@/views/exchange/ActivityList.vue'),
        meta: { title: '旧物活动', requiresAuth: true }
      },
      {
        path: 'exchange/inventory',
        name: 'ExchangeInventory',
        component: () => import('@/views/exchange/ExchangeInventory.vue'),
        meta: { title: '置换库存', requiresAuth: true }
      },
      {
        path: 'plan',
        name: 'PlanList',
        component: () => import('@/views/plan/PlanList.vue'),
        meta: { title: '空间方案', requiresAuth: true }
      },
      {
        path: 'calendar',
        name: 'CalendarView',
        component: () => import('@/views/calendar/CalendarView.vue'),
        meta: { title: '日历运维', requiresAuth: true }
      },
      {
        path: 'sys/user',
        name: 'UserList',
        component: () => import('@/views/sys/user/UserList.vue'),
        meta: { title: '用户管理', requiresAuth: true, permission: 'user:view' }
      },
      {
        path: 'sys/role',
        name: 'RoleList',
        component: () => import('@/views/sys/role/RoleList.vue'),
        meta: { title: '角色管理', requiresAuth: true, permission: 'role:view' }
      },
      {
        path: 'sys/log',
        name: 'LogList',
        component: () => import('@/views/sys/log/LogList.vue'),
        meta: { title: '操作日志', requiresAuth: true, permission: 'log:view' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const token = userStore.token

  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/')
  } else {
    next()
  }
})

export default router