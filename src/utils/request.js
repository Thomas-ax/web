// 拦截所有请求，直接返回模拟数据，不调用后端接口
export default function request(options) {
  // 模拟异步请求，返回前端假数据
  return new Promise(resolve => {
    // 模拟用户信息接口返回
    if (options.url.includes('user/info')) {
      resolve({
        code: 200,
        data: { roles: ['admin'], user: { userName: '测试用户' } }
      })
    }
    // 模拟菜单接口返回
    else if (options.url.includes('menu/routes')) {
      resolve({
        code: 200,
        data: [] // 空菜单，避免布局报错
      })
    }
    // 其他接口默认返回空成功数据
    else {
      resolve({ code: 200, data: {} })
    }
  })
}
