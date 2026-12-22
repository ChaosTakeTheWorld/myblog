import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { boot } from '@/data/store'
import { pushToast } from '@/composables/useToast'

// 样式：先令牌（--ux-* 与 .ux 基类），再项目语义变量与通用组件
import './styles/tokens.css'
import './styles/main.css'

/**
 * 启动流程：先从后端恢复登录态并加载数据，再挂载应用。
 * 这样各页面的同步 computed（读取缓存）首屏即有数据；会话恢复完成后再进入路由守卫。
 */
async function start() {
  try {
    await boot()
  } catch (err) {
    // 后端未启动 / 网络异常时仍挂载页面，并给出明确提示
    pushToast((err && err.message) || '无法连接后端服务，请确认已启动 myblog-server')
  }
  createApp(App).use(router).mount('#app')
}

start()
