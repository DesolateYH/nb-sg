import { buildingDef } from './catalog'
import { rectOf, type GridRect } from './layout'
import type { BuildingDef, HomesteadLayout, PlacedBuilding } from './types'

/**
 * 风水 —— 相邻建筑之间的加成 / 冲克。
 *
 * 规则全部 **demo 自创**：QQ三国 家园有没有风水、怎么算，二手资料只字未提。
 * 取五行的形态（相生 / 相冲）是为了让玩家「摆哪儿」有讲究 —— 没有相邻规则
 * 的话布局只是 packing，怎么塞满都行，那不叫建造玩法。
 *
 * 纯派生：从布局现算分数，再转成千分比喂给 production 的加成入口。不进协议、
 * 不进存档。分数封顶 [−30, 50]，加成范围 [880‰, 1200‰]。
 */

const MIN_SCORE = -30
const MAX_SCORE = 50

/** 两块矩形是否共边贴合（留缝、斜角、重叠都不算） */
export function areAdjacent(a: GridRect, b: GridRect): boolean {
  const verticalOverlap = a.gy < b.gy + b.h && b.gy < a.gy + a.h
  const horizontalOverlap = a.gx < b.gx + b.w && b.gx < a.gx + a.w
  return (verticalOverlap && (a.gx + a.w === b.gx || b.gx + b.w === a.gx))
    || (horizontalOverlap && (a.gy + a.h === b.gy || b.gy + b.h === a.gy))
}

interface FengShuiRule {
  name: string
  points: number
  match: (a: BuildingDef, b: BuildingDef) => boolean
}

const isElement = (d: BuildingDef, e: BuildingDef['element']) => d.element === e
const pair = (a: BuildingDef, b: BuildingDef, ea: BuildingDef['element'], eb: BuildingDef['element']) =>
  (isElement(a, ea) && isElement(b, eb)) || (isElement(b, ea) && isElement(a, eb))

/**
 * 按次序匹配，一对建筑只吃第一条命中的规则 —— 不叠加，
 * 否则「果园贴良田又贴主宅」会把一条规则重复算两遍。
 */
const RULES: readonly FengShuiRule[] = [
  {
    name: '拱宅',
    points: 3,
    match: (a, b) => (a.id === 'zhuzhai' && b.category === 'decor')
      || (b.id === 'zhuzhai' && a.category === 'decor'),
  },
  {
    name: '水润田',
    points: 8,
    match: (a, b) => (
      (a.category === 'farm' && isElement(a, 'tu') && isElement(b, 'shui'))
      || (b.category === 'farm' && isElement(b, 'tu') && isElement(a, 'shui'))
    ),
  },
  { name: '木土相生', points: 6, match: (a, b) => pair(a, b, 'mu', 'tu') },
  { name: '火炼金', points: 4, match: (a, b) => pair(a, b, 'huo', 'jin') },
  { name: '水火相冲', points: -5, match: (a, b) => pair(a, b, 'shui', 'huo') },
]

const validBuildings = (layout: HomesteadLayout | null | undefined): PlacedBuilding[] => {
  if (!layout || typeof layout !== 'object' || !Array.isArray(layout.buildings)) return []
  return layout.buildings.filter((p): p is PlacedBuilding =>
    !!p && typeof p === 'object' && !!buildingDef(p.id))
}

export interface FengShuiDetail {
  score: number
  /** 触发的规则名，按布局里的建筑对顺序，供 UI 列出来 */
  lines: string[]
}

/** 评分 + 规则明细。只遍历建筑对一次，每对只算一条规则 */
export function fengShuiDetail(layout: HomesteadLayout | null | undefined): FengShuiDetail {
  const ps = validBuildings(layout)
  const rects = ps.map(rectOf)
  let raw = 0
  const lines: string[] = []
  for (let i = 0; i < ps.length; i++) {
    const ri = rects[i]
    if (!ri) continue
    for (let j = i + 1; j < ps.length; j++) {
      const rj = rects[j]
      if (!rj || !areAdjacent(ri, rj)) continue
      const a = buildingDef(ps[i].id)!
      const bb = buildingDef(ps[j].id)!
      const rule = RULES.find((r) => r.match(a, bb))
      if (!rule) continue
      raw += rule.points
      lines.push(rule.name)
    }
  }
  return { score: Math.max(MIN_SCORE, Math.min(raw, MAX_SCORE)), lines }
}

export function fengShuiScore(layout: HomesteadLayout | null | undefined): number {
  return fengShuiDetail(layout).score
}

/** 分数 → 产出加成千分比。坏分数退化为中性 1000 */
export function fengShuiPermille(score: number): number {
  if (typeof score !== 'number' || !Number.isFinite(score)) return 1000
  return 1000 + Math.max(MIN_SCORE, Math.min(score, MAX_SCORE)) * 4
}
