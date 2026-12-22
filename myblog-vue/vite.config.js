import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// 后端服务地址：默认 http://127.0.0.1:3001，可在 .env 中用 API_PROXY_TARGET 覆盖
const createProxy = (target) => ({
  '/api': { target, changeOrigin: true },
  '/uploads': { target, changeOrigin: true }
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.API_PROXY_TARGET || 'http://127.0.0.1:3001'

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      port: 5173,
      open: false,
      // 开发联调：把 /api 与 /uploads 同源代理到 myblog-server，Cookie 无需跨域处理
      proxy: createProxy(target)
    },
    preview: {
      port: 4173,
      proxy: createProxy(target)
    }
  }
})
