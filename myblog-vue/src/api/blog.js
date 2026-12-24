/**
 * 博客后端接口清单（对应 myblog-server 的 /api/** 路由）
 *
 * 字段名与后端返回保持原样（n_id / c_id / BlogID 等），store 层直接使用，不做驼峰映射；
 * 每个分组只列出当前前端实际调用的接口，新增功能时在此追加即可。
 */

import { get, post, put, del } from './http'

/* ===== 认证与会话（6.1） ===== */

export const authApi = {
  loginBlogger: (data) => post('/auth/blogger/login', data),
  loginAdmin: (data) => post('/auth/admin/login', data),
  logout: () => post('/auth/logout'),
  me: () => get('/auth/me', { skipAuthRedirect: true })
}

/* ===== 博主账号（6.1） ===== */

export const blogApi = {
  list: () => get('/blogs'),
  register: (data) => post('/blogs/register', data),
  update: (id, data) => put(`/blogs/${id}`, data),
  changePassword: (id, data) => put(`/blogs/${id}/password`, data)
}

/* ===== 文章与评论（6.2 / 6.4.1 / 6.4.3） ===== */

export const articleApi = {
  list: (query) => get('/articles', { query }),
  replies: (id) => get(`/articles/${id}/replies`),
  hit: (id) => post(`/articles/${id}/hit`),
  createReply: (id, data) => post(`/articles/${id}/replies`, data),
  create: (data) => post('/articles', data),
  update: (id, data) => put(`/articles/${id}`, data),
  remove: (id) => del(`/articles/${id}`),
  batchRemove: (ids) => post('/articles/batch-delete', { ids })
}

export const reactionApi = {
  get: (nId) => get(`/articles/${nId}/reactions`),
  set: (nId, kind, active) => put(`/articles/${nId}/reactions`, { kind, active })
}

export const replyApi = {
  remove: (id) => del(`/admin/replies/${id}`),
  batchRemove: (ids) => post('/admin/replies/batch-delete', { ids })
}

/* ===== 分类（6.2 / 6.4.2） ===== */

export const categoryApi = {
  list: () => get('/categories'),
  create: (data) => post('/admin/categories', data),
  update: (id, data) => put(`/admin/categories/${id}`, data),
  remove: (id) => del(`/admin/categories/${id}`)
}

/* ===== 留言板（6.3 / 6.4.4） ===== */

export const messageApi = {
  list: () => get('/messages'),
  create: (data) => post('/messages', data),
  reply: (id, data) => put(`/messages/${id}/reply`, data),
  remove: (id) => del(`/messages/${id}`),
  batchRemove: (ids) => post('/messages/batch-delete', { ids })
}

/* ===== 联系人（6.4.5） ===== */

export const contactApi = {
  list: () => get('/admin/contacts'),
  create: (data) => post('/admin/contacts', data),
  update: (id, data) => put(`/admin/contacts/${id}`, data),
  remove: (id) => del(`/admin/contacts/${id}`)
}

/* ===== 友情链接（6.3 / 6.4.6） ===== */

export const linkApi = {
  list: () => get('/links'),
  create: (data) => post('/admin/links', data),
  update: (id, data) => put(`/admin/links/${id}`, data),
  remove: (id) => del(`/admin/links/${id}`)
}

/* ===== 图片与上传（6.4.7） ===== */

export const pictureApi = {
  list: () => get('/pictures'),
  create: (data) => post('/admin/pictures', data),
  remove: (id) => del(`/admin/pictures/${id}`)
}

export const uploadApi = {
  image: (file) => {
    const form = new FormData()
    form.append('file', file)
    return post('/upload', form)
  }
}

/* ===== 统计与后台重置（6.2 / 6.4.8） ===== */

export const statsApi = {
  get: (blogId) =>
    get('/stats', { query: blogId === undefined || blogId === null || blogId === '' ? undefined : { blogId } })
}

export const adminApi = {
  reset: () => post('/admin/reset')
}

/* ===== 系统管理（6.5） ===== */

export const sysApi = {
  admins: () => get('/sys/admins'),
  createAdmin: (data) => post('/sys/admins', data),
  removeAdmin: (id) => del(`/sys/admins/${id}`),
  removeBlog: (id) => del(`/sys/blogs/${id}`)
}
