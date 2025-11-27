import router from './router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

// 禁用进度条动画（可选）
NProgress.configure({ showSpinner: false })

// 直接放行所有路由，跳过所有权限校验
router.beforeEach((to, from, next) => {
  NProgress.start()
  // 强制跳转到首页，跳过登录页
  if (to.path === '/login') {
    next('/dashboard')
  } else {
    next() // 所有路由直接放行
  }
})

router.afterEach(() => {
  NProgress.done()
})
