/**
 * 图志统计 —— 把全图内容按带汇总成一份 census，供世界地图 / 成就页展示「各带多少东西」。
 *
 * 全部由既有静态表现算（ringAt 判定归带），不另存状态、不进协议、不进存档：
 * 静态表改一处，census 自动跟着变。这是「地图扩张」后让玩家读懂「这一带有多少可玩」
 * 的数据地基。
 */
import { ringAt } from '../map'
import { MOB_SPAWNS } from '../mobs'
import { GATHER_NODES } from '../gather'
import { WAYSTATIONS } from '../waystation'
import { REGIONS, type RegionId } from './regions'
import { LANDMARKS, landmarkPos } from './landmarks'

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
