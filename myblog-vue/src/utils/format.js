/**
 * 展示层工具函数
 */

/** 正文按空行切成段落 */
export function toParagraphs(content) {
  return String(content || '')
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** 摘要：取正文前 n 个字符，去掉换行 */
export function summary(content, n = 110) {
  const text = String(content || '').replace(/\s+/g, ' ').trim()
  return text.length > n ? text.slice(0, n) + '…' : text
}

/** 2010-02-18 09:20 → 2010-02-18 */
export function dateOnly(dateStr) {
  return String(dateStr || '').slice(0, 10)
}

/** 相对时间：刚刚 / N 分钟前 / N 天前 / 具体日期 */
export function fromNow(dateStr) {
  const t = parseDate(dateStr)
  if (!t) return dateStr || ''
  const diff = Date.now() - t.getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min} 分钟前`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} 小时前`
  const day = Math.floor(hour / 24)
  if (day < 30) return `${day} 天前`
  return dateOnly(dateStr)
}

function parseDate(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(String(dateStr || ''))
  if (!m) return null
  return new Date(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    Number(m[4] || 0),
    Number(m[5] || 0)
  )
}

/** 图片文件名 → 可访问路径（原项目图片放在 public/images/pictures/） */
export function pictureSrc(name) {
  if (!name) return ''
  if (/^(https?:|data:|\/)/.test(name)) return name
  return `/images/pictures/${encodeURI(name)}`
}

/**
 * 把按时间排序的累计值重采样成固定长度的序列（后台看板折线用）
 * @param {number[]} cumulative 递增的累计数组
 * @param {number} n 目标点数
 */
export function resample(cumulative, n = 24) {
  if (!cumulative.length) return Array(n).fill(0)
  const out = []
  for (let i = 0; i < n; i++) {
    const idx = Math.round((i / (n - 1)) * (cumulative.length - 1))
    out.push(cumulative[idx])
  }
  return out
}
