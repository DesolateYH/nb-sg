/**
 * 世界内容目录的通用描述器 —— 给生成出来的 worldContentCatalog.ts 用。
 *
 * 552 个世界模块的导出名各不相同（CAPTIONS / ROWS / SLOTS / NODES / 只有函数…），
 * 这里不猜具体 API、也不调用任何导出函数（避免签名不明与副作用），只看
 * ES 模块命名空间里现成的静态值：取第一张非空导出表的首行做标题/样例，
 * 没有表时退到导出名清单。两端同算、不进协议、不进存档。
 *
 * ⚠ 标题与样例的格式是 demo 自创，不含官方数值。
 */

export interface WorldContentEntry {
  /** 目录 key，格式 wNNNN */
  key: string
  /** 审计报告里的模块路径 */
  path: string
  /** 玩家可见的卷名（从首行的 name/title/label/id 取） */
  title: string
  /** 玩家可见的一句样例（从首行的 text/desc/… 取，或导出名清单） */
  sample: string
  /** 这张表的行数；没有表时是导出函数数 */
  count: number
  /** 静态导出名（按 ES 模块的字母序） */
  exports: readonly string[]
}

/** 玩家可控/静态表里都可能混入控制符，写进 HTML 前先收窄 */
export function plainText(v: unknown, max = 60): string {
  if (typeof v !== 'string') return ''
  const s = v.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim()
  return s.length > max ? s.slice(0, max) + '…' : s
}

const TITLE_KEYS = ['name', 'title', 'label', 'id', 'key'] as const
const TEXT_KEYS = ['text', 'desc', 'body', 'line', 'word', 'caption', 'quote', 'hint', 'detail'] as const

function pick(row: Record<string, unknown>, keys: readonly string[]): string {
  for (const k of keys) {
    const s = plainText(row[k], 60)
    if (s) return s
  }
  return ''
}

/** 从命名空间现算一条目录项；任何坏形状都退化成可读的索引行，不抛错 */
export function describeModule(key: string, modulePath: string, module: object): WorldContentEntry {
  const pairs = Object.entries(module) as Array<[string, unknown]>
  const names = pairs.map(([n]) => n).sort()
  const nonEmptyArray = pairs.find(([, v]) => Array.isArray(v) && v.length > 0)?.[1]
  let title = ''
  let sample = ''
  let count = 0

  if (Array.isArray(nonEmptyArray)) {
    const first: unknown = nonEmptyArray[0]
    if (typeof first === 'string') {
      sample = plainText(first)
      title = sample
    } else if (first && typeof first === 'object') {
      const row = first as Record<string, unknown>
      title = pick(row, TITLE_KEYS)
      sample = pick(row, TEXT_KEYS) || title
    }
    count = nonEmptyArray.length
  } else {
    // 只有函数的模块：列函数名，不调用。count 用导出总数，保证恒为正。
    sample = names.length ? names.slice(0, 3).join(' / ') + (names.length > 3 ? ' 等' : '') : '（无静态导出）'
    count = names.length
  }

  const entry: WorldContentEntry = {
    key,
    path: modulePath,
    title: title || key,
    sample: sample || key,
    count: Number.isSafeInteger(count) && count > 0 ? count : 0,
    exports: Object.freeze(names),
  }
  return Object.freeze(entry)
}
