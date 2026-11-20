/**
 * 图志统计 —— 把全图内容按带汇总成一份 census，供世界地图 / 成就页展示「各带多少东西」。
 *
 * 全部由既有静态表现算（ringAt 判定归带），不另存状态、不进协议、不进存档：
 * 静态表改一处，census 自动跟着变。这是「地图扩张」后让玩家读懂「这一带有多少可玩」
 * 的数据地基。
 */
import { ringAt } from '../map'
import { MOB_COUNT } from '../constants'
import { MOB_SPAWNS } from '../mobs'
import { GATHER_NODES } from '../gather'
import { WAYSTATIONS } from '../waystation'
import { REGIONS, type RegionId } from './regions'
import { LANDMARKS, landmarkPos } from './landmarks'
import { placeNameOf } from './lore'

export interface BandContent {
  band: RegionId
  mobs: number
  gather: number
  waystations: number
  landmarks: number
}

export interface Census {
  mobs: number
  gather: number
  waystations: number
  landmarks: number
  bands: BandContent[]
}

export function mapCensus(): Census {
  const bands: BandContent[] = REGIONS.map((r) => ({
    band: r.id, mobs: 0, gather: 0, waystations: 0, landmarks: 0,
  }))
  const byBand = new Map<RegionId, BandContent>(bands.map((b) => [b.band, b]))
  const bump = (x: number, y: number, k: keyof Omit<BandContent, 'band'>) => {
    const b = byBand.get(ringAt(x, y))
    if (b) b[k]++
  }
  for (const s of MOB_SPAWNS) bump(s.x, s.y, 'mobs')
  for (const n of GATHER_NODES) bump(n.x, n.y, 'gather')
  for (const w of WAYSTATIONS) bump(w.x, w.y, 'waystations')
  for (const l of LANDMARKS) {
    // 地标的坐标由 landmarkPos 现算，再按 ringAt 归带 —— 与其它实体同一口径
    const p = landmarkPos(l)
    bump(p.x, p.y, 'landmarks')
  }
  return {
    mobs: MOB_SPAWNS.length,
    gather: GATHER_NODES.length,
    waystations: WAYSTATIONS.length,
    landmarks: LANDMARKS.length,
    bands,
  }
}

/** 单带明细：复用 mapCensus 的同带行，未知带 / 坏输入返回 null */
export function regionContent(id: string): BandContent | null {
  if (typeof id !== 'string') return null
  const c = mapCensus()
  return c.bands.find((b) => b.band === id) ?? null
}

/**
 * 图志一致性自检：总数与静态表 / MOB_COUNT 常量对齐、每带合计等于总数。
 * 供开发期断言「地图扩张后各表没漏改」—— 若某处计数漂移，mismatch 会点名。
 */
export function censusTotals(): {
  mobs: number
  gather: number
  waystations: number
  landmarks: number
  bandSum: { mobs: number; gather: number; waystations: number; landmarks: number }
  ok: boolean
  mismatch: string[]
} {
  const c = mapCensus()
  const bandSum = {
    mobs: c.bands.reduce((n, b) => n + b.mobs, 0),
    gather: c.bands.reduce((n, b) => n + b.gather, 0),
    waystations: c.bands.reduce((n, b) => n + b.waystations, 0),
    landmarks: c.bands.reduce((n, b) => n + b.landmarks, 0),
  }
  const mismatch: string[] = []
  const check = (name: string, a: number, b: number) => {
    if (a !== b) mismatch.push(`${name}: ${a} != ${b}`)
  }
  check('mobs/MOB_COUNT', c.mobs, MOB_COUNT)
  check('mobs/静态表', c.mobs, MOB_SPAWNS.length)
  check('gather/静态表', c.gather, GATHER_NODES.length)
  check('waystations/静态表', c.waystations, WAYSTATIONS.length)
  check('landmarks/静态表', c.landmarks, LANDMARKS.length)
  check('bandSum.mobs', bandSum.mobs, c.mobs)
  check('bandSum.gather', bandSum.gather, c.gather)
  check('bandSum.waystations', bandSum.waystations, c.waystations)
  check('bandSum.landmarks', bandSum.landmarks, c.landmarks)
  return {
    mobs: c.mobs,
    gather: c.gather,
    waystations: c.waystations,
    landmarks: c.landmarks,
    bandSum,
    ok: mismatch.length === 0,
    mismatch,
  }
}

/**
 * 图志可读摘要：一段中文，列出总数与每带的地名 + 内容计数，供图志页/调试用。
 * 全部现算，不进协议/存档。
 */
export function censusText(): string {
  const c = mapCensus()
  const bands = c.bands
    .map((b) => `${placeNameOf(b.band)}：怪 ${b.mobs}、采集 ${b.gather}、驿 ${b.waystations}、地标 ${b.landmarks}`)
    .join('；')
  const numerals = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
  const stationWord = numerals[c.waystations] ?? String(c.waystations)
  return `巴郡东郊图志：${c.mobs} 刷怪点、${c.gather} 采集点、${stationWord}座驿站、${c.landmarks} 处地标。${bands}。`
}
