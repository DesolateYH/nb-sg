/**
 * 图鉴系列 —— 把 29 条图鉴按主题编成七组，给「收集」一条比单条更有分量的线。
 *
 * 成员 id 直接引用 codexIndex 的条目 id，不另抄名字；分组与命名是 demo 自创。
 * 全部分组只在这里定义，两端现算，不进协议、不进存档。
 */
import { CODEX_ENTRIES, type CodexRarity } from './codexIndex'

export interface CodexSeries {
  id: string
  name: string
  desc: string
  /** 成员图鉴 id，引用 CODEX_ENTRIES 的 id */
  members: string[]
  rarity: CodexRarity
}

export const CODEX_SERIES: readonly CodexSeries[] = [
  { id: 'bajun', name: '巴郡四害', desc: '四种常驻怪，从村里打到乱石岗', rarity: 'common',
    members: ['mob:zhuyeqing', 'mob:xiaomihou', 'mob:hongdiao', 'mob:xiaohongzhu'] },
  { id: 'shouguan', name: '镇关者', desc: '贴着谷壁的那几位', rarity: 'legend',
    members: ['mob:elite'] },
  { id: 'chuxing', name: '初行装', desc: '货郎最便宜的那几件', rarity: 'common',
    members: ['equip:tiejian', 'equip:taomuzhang', 'equip:bujia', 'equip:yupei'] },
  { id: 'jinggong', name: '精工装', desc: '六级的那几件，攒钱买得起', rarity: 'rare',
    members: ['equip:jingtiedao', 'equip:xuanyuzhang', 'equip:pijia', 'equip:huyufu'] },
  { id: 'zaowu', name: '造物', desc: '货郎不卖、只能打造的三件', rarity: 'epic',
    members: ['equip:chitiezhongjian', 'equip:canyufuzhang', 'equip:xuanshihuxin'] },
  { id: 'sibao', name: '四带物产', desc: '每带走一样，路上顺手收的', rarity: 'rare',
    members: ['gather:zhusun', 'gather:lugen', 'gather:canyu', 'gather:chitiekuang'] },
  { id: 'tankan', name: '踏勘者', desc: '九座驿站，走遍巴郡', rarity: 'epic',
    members: [
      'landmark:cun', 'landmark:xigu1', 'landmark:xigu2', 'landmark:xigu3', 'landmark:xigu4',
      'landmark:guji1', 'landmark:guji2', 'landmark:guji3', 'landmark:guji4',
    ] },
]

const BY_ID = new Map<string, CodexSeries>(CODEX_SERIES.map((s) => [s.id, s]))
export function codexSeriesOf(id: string): CodexSeries | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

export interface SeriesProgress {
  lit: number
  total: number
  percent: number
  complete: boolean
}

/** litIds 来自进度，是外部输入：只认字符串 id，重复 id 不重复计数 */
function litSet(litIds: unknown): Set<string> {
  return new Set(
    Array.isArray(litIds) ? litIds.filter((x): x is string => typeof x === 'string') : [],
  )
}

export function seriesProgress(series: CodexSeries | null | undefined, litIds: unknown): SeriesProgress {
  const members = series && Array.isArray(series.members) ? series.members : []
  const total = members.length
  const seen = litSet(litIds)
  let lit = 0
  for (const id of members) if (typeof id === 'string' && seen.has(id)) lit += 1
  return {
    lit, total,
    percent: total === 0 ? 0 : Math.round((lit / total) * 100),
    complete: total > 0 && lit === total,
  }
}

export interface SeriesRow extends SeriesProgress {
  seriesId: string
  name: string
  rarity: CodexRarity
}

/** 面板上七行系列进度，顺序与 CODEX_SERIES 一致 */
export function allSeriesProgress(litIds: unknown): SeriesRow[] {
  return CODEX_SERIES.map((s) => ({ seriesId: s.id, name: s.name, rarity: s.rarity, ...seriesProgress(s, litIds) }))
}

/** 已集齐的系列 id，按定义顺序 */
export function completedSeriesIds(litIds: unknown): string[] {
  const seen = litSet(litIds)
  return CODEX_SERIES.filter((s) => s.members.every((id) => seen.has(id))).map((s) => s.id)
}

// 让模块对索引条目数保持一份可校验的锚：七个系列应当恰好覆盖全表。
export const CODEX_SERIES_MEMBER_COUNT = CODEX_SERIES.reduce((n, s) => n + s.members.length, 0)
export const CODEX_SERIES_COVERS_ALL = CODEX_SERIES_MEMBER_COUNT === CODEX_ENTRIES.length
