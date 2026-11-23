/**
 * 城镇 —— 把九座驿站「升级」成有等级、有归属带的据点。
 *
 * 参照 MMO 的主城 + 卫星村结构：中心村是主城（capital），溪谷四驿是镇（town），
 * 古迹四驿是哨所（outpost）。它是一层**展示 / 归类数据**：id 复用既有驿站 id，坐标
 * 与车费全部从 WAYSTATIONS 现取，band 由 regionAt 现算 —— 不新增 id、不进协议、
 * 不改存档，所以九座驿站那条硬断言（tests/finalMapSanity）仍然绿。
 *
 * ⚠ 「主城 / 镇 / 哨所」的划分是 demo 自创（官方没有据点等级制）。
 */
import { WAYSTATIONS, type WaystationId } from '../waystation'
import { regionAt, type RegionId } from './regions'
import { travelEdges, type TravelEdge } from './travel'

export type TownTier = 'capital' | 'town' | 'outpost'

export interface Town {
  /** 复用驿站 id，不另起一套 */
  id: WaystationId
  /** 去掉「驿」尾的名字，例如「中心村驿」→「中心村」 */
  name: string
  tier: TownTier
  band: RegionId
  x: number
  y: number
}

function tierOf(id: WaystationId): TownTier {
  if (id === 'cun') return 'capital'
  if (id.startsWith('xigu')) return 'town'
  return 'outpost'
}

/** 由 WAYSTATIONS 派生，不手抄坐标 —— 驿站改一处，城镇自动跟着变 */
export const TOWNS: readonly Town[] = WAYSTATIONS.map((w) => ({
  id: w.id,
  name: w.name.replace(/驿$/, ''),
  tier: tierOf(w.id),
  band: regionAt(w.x, w.y)?.id ?? 'bamboo',
  x: w.x,
  y: w.y,
}))

const BY_ID = new Map<WaystationId, Town>(TOWNS.map((t) => [t.id, t]))

export function townOf(id: string): Town | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id as WaystationId) ?? null
}

/** 按等级筛城镇。未知层级返回空数组（外部输入不该抛错） */
export function townsByTier(tier: TownTier): Town[] {
  return TOWNS.filter((t) => t.tier === tier)
}

/** 按所在带筛城镇。未知带返回空数组（返回 TOWNS 里的真对象） */
export function townsInBand(band: RegionId): Town[] {
  return TOWNS.filter((t) => t.band === band) as Town[]
}

/**
 * 离给定坐标最近的城镇（无距离上限，永远返回一座）。非有限坐标返回 null。
 * 并列时取表里靠前的那座 —— TOWNS 顺序固定，结果确定。
 */
export function nearestTown(x: number, y: number): Town | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  let best: Town | null = null
  let bestD = Infinity
  for (const t of TOWNS) {
    const dx = x - t.x
    const dy = y - t.y
    // 欧氏距离不小于任一轴绝对差：一轴已拉开到 bestD 之外就不可能更近，
    // 省下这次开方。坐标已守成有限，非有限分支不会被绕过。
    if (Math.abs(dx) >= bestD || Math.abs(dy) >= bestD) continue
    const d = Math.hypot(dx, dy)
    if (!Number.isFinite(d) || d >= bestD) continue
    bestD = d
    best = t
  }
  return best
}

/**
 * 一座城镇提供哪些服务。参照 MMO 的主城功能最全、据点逐级减少：
 * 主城（中心村）= 货郎 / 铁匠 / 悬赏 / 驿站；镇 = 货郎 / 悬赏 / 驿站；
 * 哨所 = 驿站（只能发车）。每座都能发车，所以驿站服务恒在。
 * ⚠ 服务的分配是 demo 自创（官方没有据点服务体系）。
 */
const SERVICES_BY_TIER: Record<TownTier, string[]> = {
  capital: ['货郎', '铁匠', '悬赏', '驿站'],
  town: ['货郎', '悬赏', '驿站'],
  outpost: ['驿站'],
}

export function townServices(id: string): string[] {
  if (typeof id !== 'string') return []
  const t = townOf(id)
  if (!t) return []
  return [...SERVICES_BY_TIER[t.tier]]
}

/**
 * 城际路网：城镇与驿站 1:1（同 id、同坐标），所以路网就是 travelEdges 的那棵树。
 * 不在 towns 里另算一遍，避免两份 MST 逻辑漂移。
 */
export function townRoads(): TravelEdge[] {
  return travelEdges()
}
