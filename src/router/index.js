import Vue from 'vue'
import Router from 'vue-router'
import Layout from '@/layout'

Vue.use(Router)

export const constantRoutes = [
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/dashboard/index'), // 原首页，保留
        name: 'Dashboard',
        meta: { title: '首页', icon: 'home' }
      }
    ]
  },
  // 新增：用户模块路由（核心配置）
  {
    path: '/user', // 模块根路径（URL中显示为 /user）
    component: Layout, // 继承布局（和首页保持一致的头部/侧边栏）
    redirect: '/user/list', // 默认跳转到用户列表子页面
    name: 'UserModule', // 模块名称（唯一）
    meta: {
      title: '用户模块', // 侧边栏/面包屑显示的名称
      icon: 'user' // 图标（可根据项目图标库调整，如 'people' 等）
    },
    children: [
      {
        path: 'list', // 子页面路径（完整URL：/user/list）
        component: () => import('@/views/user/index'), // 你的用户模块默认页面（必须存在）
        name: 'UserList', // 子页面名称（唯一）
        meta: { title: '用户列表' } // 子页面显示名称
      }
      // 若有更多子页面（如用户详情、新增用户），可在此处继续添加
      // 示例：
      // {
      //   path: 'detail',
      //   component: () => import('@/views/user/detail'),
      //   name: 'UserDetail',
      //   meta: { title: '用户详情' }
      // }
    ]
  }
]

const createRouter = () => new Router({
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

export default router
