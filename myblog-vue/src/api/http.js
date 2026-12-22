/**
 * HTTP 请求封装 —— 统一处理后端响应包 { code, message, data }
 *
 * 约定（见 docs/前后端对接文档.md 第 5 节）：
 *   - 开发环境经 Vite server.proxy 把 /api、/uploads 转发到后端，Cookie 同源携带；
 *   - code !== 0 或 HTTP 非 2xx 一律抛出 ApiError，message 可直接展示给用户；
 *   - 401 / 40100 触发全局未登录处理（清理本地会话并跳转登录页），
 *     恢复登录态时调用的 GET /api/auth/me 传 skipAuthRedirect 跳过。
 */

/** 接口前缀：默认 /api，可在 .env 中通过 VITE_API_BASE 覆盖 */
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '')

/** 由路由层注册的未登录处理器，避免 http 模块直接依赖 router / store */
let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

/** 接口业务错误（带后端业务码与 HTTP 状态码，便于页面按需区分） */
export class ApiError extends Error {
  constructor(message, { code = 0, status = 0 } = {}) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

/* ===== 内部工具 ===== */

function buildQuery(query) {
  if (!query) return ''
  const search = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.append(key, value)
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}

function notifyUnauthorized() {
  if (typeof unauthorizedHandler === 'function') unauthorizedHandler()
}

/* ===== 核心请求函数 ===== */

/**
 * @param {string} path 以 / 开头的接口路径（不含 /api 前缀）
 * @param {object} options
 * @param {string} [options.method='GET']
 * @param {any}    [options.body] 普通对象按 JSON 发送；FormData 原样发送（文件上传）
 * @param {object} [options.query] 查询参数，自动忽略空值
 * @param {boolean} [options.skipAuthRedirect=false] 401 时不触发全局跳转
 */
export async function request(path, { method = 'GET', body, query, skipAuthRedirect = false } = {}) {
  const url = `${API_BASE}${path}${buildQuery(query)}`
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const init = {
    method,
    credentials: 'include',
    headers: { Accept: 'application/json' }
  }
  if (body !== undefined) {
    if (isFormData) {
      init.body = body
    } else {
      init.headers['Content-Type'] = 'application/json'
      init.body = JSON.stringify(body)
    }
  }

  let res
  try {
    res = await fetch(url, init)
  } catch (e) {
    throw new ApiError('无法连接后端服务，请确认已启动 myblog-server', { code: -1, status: 0 })
  }

  // 统一响应包解析；非 JSON（如代理错误页）时按 HTTP 状态兜底
  let payload = null
  try {
    payload = await res.json()
  } catch (e) {
    payload = null
  }

  const hasEnvelope = payload && typeof payload.code === 'number'
  const code = hasEnvelope ? payload.code : res.ok ? 0 : res.status * 100
  const message = (payload && payload.message) || `请求失败（HTTP ${res.status}）`

  if (!res.ok || code !== 0) {
    if ((res.status === 401 || code === 40100) && !skipAuthRedirect) notifyUnauthorized()
    throw new ApiError(message, { code, status: res.status })
  }

  return hasEnvelope ? payload.data : null
}

/* ===== 语法糖 ===== */

export function get(path, options = {}) {
  return request(path, { ...options, method: 'GET' })
}

export function post(path, body, options = {}) {
  return request(path, { ...options, method: 'POST', body })
}

export function put(path, body, options = {}) {
  return request(path, { ...options, method: 'PUT', body })
}

export function del(path, options = {}) {
  return request(path, { ...options, method: 'DELETE' })
}
