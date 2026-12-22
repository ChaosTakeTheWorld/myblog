/**
 * 数据仓库 —— 由后端 API（myblog-server）驱动的响应式数据缓存
 *
 * 改造说明：
 *   - 页面仍然同步读取 db / session 以及 listXxx() 查询函数（视图结构保持不变）；
 *   - 9 张表的数据在启动（boot）与登录状态变化时从后端拉取，写操作调用接口成功后
 *     用返回记录同步更新缓存，因此无需把每个页面都改成 onMounted 异步加载；
 *   - 会话改由服务端 HttpOnly Cookie 维护，启动时调用 GET /api/auth/me 恢复；
 *   - 阅读量自增失败不打断阅读；点赞 / 收藏 / 高亮仍为浏览器本地功能（后端未提供接口）；
 *   - 后端没有软删除，删除操作不再提供「撤销」，改为成功提示 + 失败 Toast 报错。
 */

import { reactive, computed } from 'vue'
import { ApiError } from '@/api/http'
import {
  authApi,
  blogApi,
  articleApi,
  replyApi,
  categoryApi,
  messageApi,
  contactApi,
  linkApi,
  pictureApi,
  statsApi,
  uploadApi,
  adminApi,
  sysApi
} from '@/api/blog'

/* ===== 响应式数据缓存（对应后端的 9 张业务表） ===== */

export const db = reactive({
  blogs: [],
  admins: [],
  categories: [],
  articles: [],
  replies: [],
  messages: [],
  links: [],
  pictures: [],
  contacts: []
})

/* ===== 会话（字段与 /api/auth/me 返回的 session 一致） ===== */

export const session = reactive({
  userName: null,
  role: null,
  blogId: null,
  superAdmin: null
})

export const isLoggedIn = computed(() => !!session.userName)
export const isAdmin = computed(() => session.role === 'admin')
export const currentBlog = computed(
  () => db.blogs.find((b) => b.BlogID === session.blogId) || null
)

function applySession(next) {
  session.userName = next?.userName ?? null
  session.role = next?.role ?? null
  session.blogId = next?.blogId ?? null
  session.superAdmin = next?.superAdmin ?? null
}

function clearSession() {
  applySession(null)
}

/** 401 时由路由层调用：清空会话，并丢弃仅登录后可读取的数据 */
export function handleSessionExpired() {
  clearSession()
  db.contacts = []
  db.admins = []
}

/* ===== 统计数字缓存（/api/stats 全站与各博客作用域） ===== */

const statsCache = reactive({})

function statsKey(blogId) {
  return blogId === null || blogId === undefined || blogId === '' ? 'all' : String(blogId)
}

async function refreshStats() {
  const all = await statsApi.get()
  statsCache.all = all
  await Promise.all(
    db.blogs.map(async (b) => {
      statsCache[String(b.BlogID)] = await statsApi.get(b.BlogID)
    })
  )
}

/** 写操作后静默刷新统计，不阻塞页面交互 */
function refreshStatsQuietly() {
  refreshStats().catch(() => {
    // 统计非关键路径，失败时保留上一次结果
  })
}

/* ===== 从后端加载数据 ===== */

async function fetchPublicData() {
  const [blogs, categories, articles, messages, links, pictures] = await Promise.all([
    blogApi.list(),
    categoryApi.list(),
    articleApi.list(),
    messageApi.list(),
    linkApi.list(),
    pictureApi.list()
  ])
  // 评论：按文章逐篇拉取（公开接口），合并成镜像表的全部评论
  const replyLists = await Promise.all(articles.map((a) => articleApi.replies(a.n_id)))
  return {
    blogs,
    categories,
    articles,
    messages,
    links,
    pictures,
    replies: replyLists.flat()
  }
}

async function fetchPrivateData() {
  if (!isLoggedIn.value) return { contacts: [], admins: [] }
  const contacts = await contactApi.list()
  const admins = isAdmin.value ? await sysApi.admins() : []
  return { contacts, admins }
}

/**
 * 全量刷新缓存：公共数据 + 登录后的后台数据（联系人；管理员还包括管理员列表）+ 统计。
 * 登录、退出、重置、删除博客后调用。
 */
export async function refreshAll() {
  const publicData = await fetchPublicData()
  const privateData = await fetchPrivateData()
  Object.assign(db, publicData, privateData)
  await refreshStats()
}

async function restoreSession() {
  try {
    const data = await authApi.me()
    applySession(data.session)
  } catch (err) {
    if (err instanceof ApiError && (err.code === 40100 || err.status === 401)) clearSession()
    else throw err
  }
}

/** 应用启动时调用：恢复 Cookie 会话，再加载页面所需数据 */
export async function boot() {
  await restoreSession()
  await refreshAll()
}

/* ===== 工具函数 ===== */

/** 分类名查询（原 SQL：select c_name from Category where c_id=...） */
export function categoryName(cId) {
  const c = db.categories.find((x) => x.c_id === Number(cId))
  return c ? c.c_name : '未分类'
}

export function categoryById(cId) {
  return db.categories.find((x) => x.c_id === Number(cId)) || null
}

/* ===== 查询（同步读取缓存，页面 computed 可直接复用） ===== */

/** 文章列表，可按分类 / 博客过滤 */
export function listArticles({ cId = null, blogId = null, keyword = '', sort = 'date' } = {}) {
  let rows = db.articles.slice()
  if (cId !== null && cId !== '' && cId !== undefined) {
    rows = rows.filter((a) => a.c_id === Number(cId))
  }
  if (blogId !== null && blogId !== undefined) {
    rows = rows.filter((a) => a.BlogID === Number(blogId))
  }
  const kw = keyword.trim().toLowerCase()
  if (kw) {
    rows = rows.filter(
      (a) =>
        a.n_title.toLowerCase().includes(kw) ||
        a.n_key.toLowerCase().includes(kw) ||
        a.n_content.toLowerCase().includes(kw) ||
        a.n_author.toLowerCase().includes(kw)
    )
  }
  if (sort === 'hit') rows.sort((a, b) => b.n_hit - a.n_hit)
  else if (sort === 're') rows.sort((a, b) => b.n_re - a.n_re)
  else rows.sort((a, b) => (a.n_date < b.n_date ? 1 : -1))
  return rows
}

/** 推荐文章（n_iscmd = 1，按日期倒序） */
export function listRecommended(limit = 10) {
  return db.articles
    .filter((a) => a.n_iscmd === 1)
    .sort((a, b) => (a.n_date < b.n_date ? 1 : -1))
    .slice(0, limit)
}

/** 最新评论（r_date 倒序） */
export function listLatestReplies(limit = 6) {
  return db.replies
    .slice()
    .sort((a, b) => (a.r_date < b.r_date ? 1 : -1))
    .slice(0, limit)
}

/** 某篇文章的评论 */
export function listRepliesOf(nId) {
  return db.replies
    .filter((r) => r.n_id === Number(nId))
    .sort((a, b) => (a.r_date < b.r_date ? 1 : -1))
}

/** 文章详情 */
export function getArticle(nId) {
  return db.articles.find((a) => a.n_id === Number(nId)) || null
}

/** 上一篇文章（按 n_date 比较，同日按 n_id 比较，与后端 /neighbors 规则一致） */
export function getPrevArticle(nId) {
  const cur = getArticle(nId)
  if (!cur) return null
  const older = db.articles
    .filter((a) => a.n_date < cur.n_date || (a.n_date === cur.n_date && a.n_id < cur.n_id))
    .sort((a, b) => (a.n_date < b.n_date ? 1 : a.n_date > b.n_date ? -1 : b.n_id - a.n_id))
  return older[0] || null
}

/** 下一篇文章（同上） */
export function getNextArticle(nId) {
  const cur = getArticle(nId)
  if (!cur) return null
  const newer = db.articles
    .filter((a) => a.n_date > cur.n_date || (a.n_date === cur.n_date && a.n_id > cur.n_id))
    .sort((a, b) => (a.n_date > b.n_date ? 1 : a.n_date < b.n_date ? -1 : a.n_id - b.n_id))
  return newer[0] || null
}

/** 分类列表（附每个分类的文章数 count），可按博主过滤 */
export function listCategories(blogId = null) {
  let rows = db.categories.slice()
  if (blogId !== null && blogId !== undefined) {
    rows = rows.filter((c) => c.BlogID === Number(blogId))
  }
  return rows.map((c) => ({
    ...c,
    count: db.articles.filter((a) => a.c_id === c.c_id).length
  }))
}

/** 留言列表（mdate 倒序） */
export function listMessages() {
  return db.messages.slice().sort((a, b) => (a.mdate < b.mdate ? 1 : -1))
}

/** 友情链接 */
export function listLinks() {
  return db.links.slice()
}

/** 图片，可按博主过滤 */
export function listPictures(blogId = null) {
  let rows = db.pictures.slice()
  if (blogId !== null && blogId !== undefined) {
    rows = rows.filter((p) => p.BlogID === Number(blogId))
  }
  return rows
}

/** 联系人，可按博主过滤 */
export function listContacts(blogId = null) {
  let rows = db.contacts.slice()
  if (blogId !== null && blogId !== undefined) {
    rows = rows.filter((c) => c.BlogID === Number(blogId))
  }
  return rows
}

/** 本地兜底统计（服务端统计尚未返回时使用，字段与 /api/stats 一致） */
function computeLocalStats(blogId = null) {
  const articles = blogId ? db.articles.filter((a) => a.BlogID === Number(blogId)) : db.articles
  const articleIds = new Set(articles.map((a) => a.n_id))
  const replies = blogId ? db.replies.filter((r) => articleIds.has(r.n_id)) : db.replies
  return {
    articles: articles.length,
    categories: blogId ? db.categories.filter((c) => c.BlogID === Number(blogId)).length : db.categories.length,
    replies: replies.length,
    hits: articles.reduce((s, a) => s + a.n_hit, 0),
    messages: db.messages.length,
    links: db.links.length,
    pictures: blogId ? db.pictures.filter((p) => p.BlogID === Number(blogId)).length : db.pictures.length,
    contacts: blogId ? db.contacts.filter((c) => c.BlogID === Number(blogId)).length : db.contacts.length,
    blogs: db.blogs.length,
    admins: db.admins.length
  }
}

/** 统计数字：优先取后端 /api/stats 的结果 */
export function getStats(blogId = null) {
  return statsCache[statsKey(blogId)] || computeLocalStats(blogId)
}

/** 用户名查重（注册页实时校验；提交时后端仍会再次校验唯一性） */
export function isUserNameTaken(name) {
  const target = String(name || '').trim()
  return db.blogs.some((b) => b.UserName === target)
}

/* ===== 认证与会话 ===== */

/** 博主登录；失败返回 { ok: false, error } 供表单展示 */
export async function loginBlog(userName, passWord) {
  try {
    const data = await authApi.loginBlogger({ userName: userName.trim(), passWord })
    applySession(data.session)
    // 登录本身已成功；数据刷新失败不按登录失败处理，刷新页面即可恢复
    await refreshAll().catch(() => {})
    return { ok: true, blog: data.blog }
  } catch (err) {
    return { ok: false, error: err.message || '登录失败' }
  }
}

/** 管理员登录 */
export async function loginAdmin(userName, passWord) {
  try {
    const data = await authApi.loginAdmin({ userName: userName.trim(), passWord })
    applySession(data.session)
    await refreshAll().catch(() => {})
    return { ok: true, admin: data.admin }
  } catch (err) {
    return { ok: false, error: err.message || '登录失败' }
  }
}

/** 注册博主（后端注册成功即建立会话，这里再拉一次 /auth/me 同步会话与缓存） */
export async function registerBlog(payload) {
  try {
    const row = await blogApi.register({
      userName: payload.userName.trim(),
      passWord: payload.passWord || '',
      reallyName: (payload.reallyName || '').trim(),
      sex: payload.sex || '男',
      birthday: payload.birthday || '',
      subject: (payload.subject || '').trim(),
      email: (payload.email || '').trim(),
      address: (payload.address || '').trim(),
      postCode: (payload.postCode || '').trim(),
      mobilePhone: (payload.mobilePhone || '').trim(),
      qq: (payload.qq || '').trim(),
      question: (payload.question || '').trim(),
      answer: (payload.answer || '').trim()
    })
    // 注册成功即已建立会话；后续数据加载失败不影响注册结果
    await restoreSession().catch(() => {})
    await refreshAll().catch(() => {})
    return { ok: true, row }
  } catch (err) {
    return { ok: false, error: err.message || '注册失败' }
  }
}

/** 退出登录：通知后端销毁会话，清空后台数据并重新拉取公共数据 */
export async function logout() {
  try {
    await authApi.logout()
  } catch (err) {
    // 会话可能已过期，仍继续清理本地状态
  }
  handleSessionExpired()
  try {
    await refreshAll()
  } catch (err) {
    // 公共数据刷新失败不阻断退出流程
  }
}

/* ===== 文章 ===== */

/** 阅读量 +1（服务端原子自增；失败静默，不打断阅读） */
export async function increaseHit(nId) {
  try {
    const res = await articleApi.hit(nId)
    const a = getArticle(nId)
    if (a && res) a.n_hit = Number(res.n_hit)
    refreshStatsQuietly()
  } catch (err) {
    // 忽略：阅读统计失败不影响正常浏览
  }
}

/** 新增文章（BlogID 由后端按当前会话作用域写入） */
export async function addArticle({ title, author, key, content, isCmd, cId }) {
  const row = await articleApi.create({ title, author, key, content, isCmd, cId })
  db.articles.push(row)
  refreshStatsQuietly()
  return row
}

/** 修改文章（n_hit / n_re / n_date / BlogID 后端保持不变） */
export async function updateArticle(nId, patch) {
  const row = await articleApi.update(nId, {
    title: patch.title,
    author: patch.author,
    key: patch.key,
    content: patch.content,
    isCmd: patch.isCmd,
    cId: patch.cId
  })
  const a = getArticle(nId)
  if (a) Object.assign(a, row)
  return true
}

function removeArticleLocally(nId) {
  const id = Number(nId)
  const i = db.articles.findIndex((a) => a.n_id === id)
  if (i < 0) return false
  db.articles.splice(i, 1)
  // 与后端级联规则一致：同时删除该文章的评论
  for (let j = db.replies.length - 1; j >= 0; j--) {
    if (db.replies[j].n_id === id) db.replies.splice(j, 1)
  }
  return true
}

/** 删除文章（后端级联删除评论） */
export async function deleteArticle(nId) {
  await articleApi.remove(nId)
  removeArticleLocally(nId)
  refreshStatsQuietly()
  return true
}

/** 批量删除文章 */
export async function deleteArticles(ids) {
  if (!ids.length) return 0
  const res = await articleApi.batchRemove(ids)
  ids.forEach((id) => removeArticleLocally(id))
  refreshStatsQuietly()
  return res ? res.deleted : 0
}

/* ===== 评论 ===== */

function recountReplies(nId) {
  const a = getArticle(nId)
  if (a) a.n_re = db.replies.filter((r) => r.n_id === Number(nId)).length
}

function removeReplyLocally(rId) {
  const i = db.replies.findIndex((r) => r.r_id === Number(rId))
  if (i < 0) return false
  const nId = db.replies[i].n_id
  db.replies.splice(i, 1)
  recountReplies(nId)
  return true
}

/** 发表评论（后端返回新评论并同步重算 n_re） */
export async function addReply({ nId, nick, title, content }) {
  const row = await articleApi.createReply(nId, { nick, title, content })
  db.replies.push(row)
  recountReplies(nId)
  refreshStatsQuietly()
  return row
}

/** 删除单条评论 */
export async function deleteReply(rId) {
  await replyApi.remove(rId)
  removeReplyLocally(rId)
  refreshStatsQuietly()
  return true
}

/** 批量删除评论 */
export async function deleteReplies(ids) {
  if (!ids.length) return 0
  const res = await replyApi.batchRemove(ids)
  ids.forEach((id) => removeReplyLocally(id))
  refreshStatsQuietly()
  return res ? res.deleted : 0
}

/* ===== 分类 ===== */

/** 新增分类；返回 { ok, row } 或 { ok: false, error } 供表单展示提示 */
export async function addCategory(name, blogId) {
  const n = name.trim()
  if (!n) return { ok: false, error: '分类名称不能为空' }
  try {
    const row = await categoryApi.create({ c_name: n })
    db.categories.push(row)
    refreshStatsQuietly()
    return { ok: true, row }
  } catch (err) {
    return { ok: false, error: err.message || '添加失败' }
  }
}

/** 修改分类名 */
export async function updateCategory(cId, name) {
  const n = name.trim()
  if (!n) return false
  const row = await categoryApi.update(cId, { c_name: n })
  const c = db.categories.find((x) => x.c_id === Number(cId))
  if (c) c.c_name = row.c_name
  return true
}

/** 删除分类：该分类下文章归入未分类（c_id = 0），与后端一致 */
export async function deleteCategory(cId) {
  const id = Number(cId)
  await categoryApi.remove(id)
  const i = db.categories.findIndex((c) => c.c_id === id)
  if (i >= 0) db.categories.splice(i, 1)
  db.articles.forEach((a) => {
    if (a.c_id === id) a.c_id = 0
  })
  refreshStatsQuietly()
  return true
}

/* ===== 留言 ===== */

/** 发表留言 */
export async function addMessage({ nickname, title, homepage, content }) {
  const row = await messageApi.create({ nickname, title, homepage, content })
  db.messages.push(row)
  refreshStatsQuietly()
  return row
}

/** 回复留言（后端把 hf 去除首尾空白后截断为 20 字符） */
export async function replyMessage(id, hf) {
  const row = await messageApi.reply(id, { hf })
  const m = db.messages.find((x) => x.id === Number(id))
  if (m) Object.assign(m, row)
  return true
}

/** 删除留言 */
export async function deleteMessage(id) {
  await messageApi.remove(id)
  const i = db.messages.findIndex((m) => m.id === Number(id))
  if (i >= 0) db.messages.splice(i, 1)
  refreshStatsQuietly()
  return true
}

/** 批量删除留言 */
export async function deleteMessages(ids) {
  if (!ids.length) return 0
  const res = await messageApi.batchRemove(ids)
  const idSet = new Set(ids.map(Number))
  for (let i = db.messages.length - 1; i >= 0; i--) {
    if (idSet.has(db.messages[i].id)) db.messages.splice(i, 1)
  }
  refreshStatsQuietly()
  return res ? res.deleted : 0
}

/* ===== 友情链接 ===== */

export async function addLink({ name, url }) {
  const row = await linkApi.create({ l_name: name.trim(), l_url: url.trim() })
  db.links.push(row)
  refreshStatsQuietly()
  return row
}

export async function updateLink(lId, { name, url }) {
  const row = await linkApi.update(lId, { l_name: name.trim(), l_url: url.trim() })
  const l = db.links.find((x) => x.l_id === Number(lId))
  if (l) Object.assign(l, row)
  return true
}

export async function deleteLink(lId) {
  await linkApi.remove(lId)
  const i = db.links.findIndex((x) => x.l_id === Number(lId))
  if (i >= 0) db.links.splice(i, 1)
  refreshStatsQuietly()
  return true
}

/* ===== 联系人 ===== */

function pickContactFields(row) {
  return {
    FriendName: row.FriendName,
    Sex: row.Sex,
    Birthday: row.Birthday,
    QQ: row.QQ,
    Email: row.Email,
    MobilePhone: row.MobilePhone,
    Address: row.Address
  }
}

export async function addContact(row) {
  const created = await contactApi.create(pickContactFields(row))
  db.contacts.push(created)
  refreshStatsQuietly()
  return created
}

export async function updateContact(id, patch) {
  const updated = await contactApi.update(id, pickContactFields(patch))
  const c = db.contacts.find((x) => x.MessageID === Number(id))
  if (c) Object.assign(c, updated)
  return true
}

export async function deleteContact(id) {
  await contactApi.remove(id)
  const i = db.contacts.findIndex((c) => c.MessageID === Number(id))
  if (i >= 0) db.contacts.splice(i, 1)
  refreshStatsQuietly()
  return true
}

/* ===== 图片 ===== */

/** 上传图片文件到后端，返回可公开访问的 URL（/uploads/xxx） */
export async function uploadImage(file) {
  const res = await uploadApi.image(file)
  return res.url
}

/** 新增图片记录（BlogID 由后端按当前作用域写入） */
export async function addPicture({ subject, imageUrl }) {
  const row = await pictureApi.create({ Subject: subject.trim(), ImageUrl: imageUrl })
  db.pictures.push(row)
  refreshStatsQuietly()
  return row
}

export async function deletePicture(id) {
  await pictureApi.remove(id)
  const i = db.pictures.findIndex((p) => p.PictureID === Number(id))
  if (i >= 0) db.pictures.splice(i, 1)
  refreshStatsQuietly()
  return true
}

/* ===== 博主资料 ===== */

export async function updateBlog(blogId, patch) {
  const row = await blogApi.update(blogId, patch)
  const b = db.blogs.find((x) => x.BlogID === Number(blogId))
  if (b) Object.assign(b, row)
  // 博主修改自己的登录名后，会话里的 userName 由后端同步更新
  if (isLoggedIn.value && session.blogId === Number(blogId) && row.UserName) {
    session.userName = row.UserName
  }
  return true
}

/** 修改密码：需提供原密码，新密码至少 6 位（由后端校验并返回提示） */
export async function changePassword(blogId, { oldPassword, newPassword }) {
  await blogApi.changePassword(blogId, { oldPassword, newPassword })
  return true
}

/* ===== 系统管理 ===== */

/** 删除博客（后端级联清理，保留留言与友链），随后整体刷新缓存 */
export async function deleteBlog(blogId) {
  await sysApi.removeBlog(blogId)
  await refreshAll()
  return true
}

export async function addAdmin({ userName, passWord, superAdmin }) {
  const row = await sysApi.createAdmin({
    userName: userName.trim(),
    passWord,
    superAdmin: !!superAdmin
  })
  db.admins.push(row)
  refreshStatsQuietly()
  return row
}

export async function deleteAdmin(id) {
  await sysApi.removeAdmin(id)
  const i = db.admins.findIndex((a) => a.ID === Number(id))
  if (i >= 0) db.admins.splice(i, 1)
  refreshStatsQuietly()
  return true
}

/* ===== 演示用重置 ===== */

/** 重置为初始数据（后端仅非生产环境开放；成功后整体刷新缓存） */
export async function resetAll() {
  await adminApi.reset()
  await refreshAll()
  return true
}
