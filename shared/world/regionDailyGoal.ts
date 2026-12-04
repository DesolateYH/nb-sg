/**
 * 分区每日探索目标 —— 每带列出几条「今天可以去做的事」，按天轮换挑一条。
 *
 * 为什么要做：地图扩大后，玩家常常不知道今天去哪一带、做什么。分区的驿站、采集点、
 * 精英都是静态表，可以现算出一组目标；按天轮换只挑一条，既不啰嗦，也给一个明确的
 * 小目的。驿站进度来自外部传入的已踏勘 id 列表（与 explorationProgress 同一口径），
 * 不进协议、不进存档。
 *
 * ⚠ 目标的措辞是 demo 自创。「留意守关精英」只是提示，不跟踪击杀进度。
 */
import { WAYSTATIONS } from '../waystation'
import { GATHER_NODES } from '../gather'
import { MOB_SPAWNS } from '../mobs'
import { ITEMS } from '../items'
import { regionAt, regionOf } from './regions'

/**
 * 分区里不随玩家进度变化的部分：驿站 id 列表、采集材料那一句、精英数。
 * 驿站 / 采集点 / 刷怪点都是静态表，逐个 regionAt 判带的结果只取决于分区 id，
 * 所以按分区缓存一次；每次调用只重新数「已踏勘」。
 */
interface StaticGoals {
  stationIds: string[]
  itemLine: string | null
  elites: number
}
const STATIC_GOALS = new Map<string, StaticGoals>()

function staticGoalsOf(regionId: string): StaticGoals {
  const hit = STATIC_GOALS.get(regionId)
  if (hit) return hit
  const stationIds = WAYSTATIONS
    .filter((w) => regionAt(w.x, w.y)?.id === regionId)
    .map((w) => w.id)
  const items = [...new Set(GATHER_NODES.filter((n) => regionAt(n.x, n.y)?.id === regionId).map((n) => n.item))]
  const itemLine = items.length > 0
    ? `采集 ${items.length} 种材料：${items.map((i) => ITEMS[i].name).join('、')}`
    : null
  const elites = MOB_SPAWNS.filter((s) => s.elite && regionAt(s.x, s.y)?.id === regionId).length
  const out: StaticGoals = { stationIds, itemLine, elites }
  STATIC_GOALS.set(regionId, out)
  return out
}

/**
 * 某带的目标列表。visited 是已踏勘的驿站 id 列表，非数组或非字符串项一律忽略。
 * 未知分区返回 null；已知分区至少有一条（采集点每带都有）。
 */
export function regionGoals(regionId: unknown, visited: unknown): string[] | null {
  if (typeof regionId !== 'string') return null
  const r = regionOf(regionId)
  if (!r) return null
  const seen = new Set<string>(
    Array.isArray(visited) ? visited.filter((v): v is string => typeof v === 'string') : [],
  )
  const s = staticGoalsOf(r.id)

  const goals: string[] = []
  if (s.stationIds.length > 0) {
    const done = s.stationIds.filter((id) => seen.has(id)).length
    goals.push(`踏勘驿站 ${done}/${s.stationIds.length}`)
  }
  if (s.itemLine !== null) goals.push(s.itemLine)
  if (s.elites > 0) goals.push(`留意守关精英 ${s.elites} 只`)

  return goals
}

/**
 * 按天轮换挑一条目标：day 对条数取模，负数向前回绕。非安全整数的 day 当第 0 天。
 * 未知分区返回 null。
 */
export function regionDailyGoal(regionId: unknown, visited: unknown, day: unknown): string | null {
  const goals = regionGoals(regionId, visited)
  if (!goals || goals.length === 0) return null
  const d = Number.isSafeInteger(day) ? (day as number) : 0
  const n = goals.length
  return goals[((d % n) + n) % n]
}
