/**
 * 主线任务的目标进度派生。纯函数；不进协议/存档。
 *
 * 四类目标对应四种「客户端已经拿得到」的信号：
 *  - kill    → per-mob 击杀数；没有逐怪统计时退化用 total kills（demo 近似）
 *  - collect → 背包物品数量（存档里本来就有）
 *  - talk    → 对话过的 NPC id（只在内存，入存档要 schema → 见 DEFERRED.md）
 *  - explore → 踏勘过的驿站 id（存档里本来就有）
 *
 * ⚠ 退化那条是有意的：逐怪击杀数不在存档里，但「累计击杀」在。主线是引导，
 * 用总量近似不会改变任何既有存档/协议；精确逐怪统计属于 tier 4，没做。
 * 所有计数都走同一个净化：NaN/无穷/负数/小数/字符串一律归零。
 */

import { storyQuestOf, type StoryObjective, type StoryQuestId } from './storyQuest'
import type { Stats } from './stats'

export interface StoryProgressInput {
  level?: number
  stats?: Stats
  /** key = MobType。可缺省，缺时用 stats.kills 总量近似 */
  kills?: Readonly<Record<string, number>>
  /** key = 物品 id。缺省视为空包 */
  items?: Readonly<Record<string, number>>
  /** 对话过的 NPC id。缺省视为没和任何人说过话 */
  talked?: readonly unknown[]
  /** 踏勘过的驿站 id。缺省视为没踏勘过 */
  visited?: readonly unknown[]
}

export interface StoryObjectiveProgress {
  got: number
  need: number
}

export interface StoryQuestProgress extends StoryObjectiveProgress {
  id: StoryQuestId | null
  done: boolean
}

const cleanCount = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0

/** 记录取值只认自有属性 + 有限数，避开原型链与字符串的隐式强转 */
function countIn(rec: unknown, key: string): number {
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return 0
  if (!Object.prototype.hasOwnProperty.call(rec, key)) return 0
  return cleanCount((rec as Record<string, unknown>)[key])
}

function idCount(list: unknown, target: string): number {
  if (!Array.isArray(list)) return 0
  // 精确匹配：'xigu10' 不会把 'xigu1' 算进去
  return list.filter((v) => typeof v === 'string' && v === target).length
}

/** 单个目标的进度。坏 def / 未知类型返回 { got: 0, need: 0 } */
export function storyObjectiveProgress(
  objective: StoryObjective | unknown, input: StoryProgressInput | unknown,
): StoryObjectiveProgress {
  const zero = { got: 0, need: 0 }
  if (!objective || typeof objective !== 'object') return zero
  const o = objective as Partial<StoryObjective>
  const need = cleanCount(o.need)
  if (need === 0) return zero
  const src = input && typeof input === 'object' ? (input as StoryProgressInput) : {}
  let got = 0
  switch (o.type) {
    case 'kill': {
      // 目标必须是有名字的怪种。缺 target 时按「认不出这条目标」处理，
      // 不能拿总击杀把它凑成一条进度（评审发现的失败场景）
      const target = o.target
      if (typeof target !== 'string' || target.length === 0) return zero
      // 退化只在**根本没有 per-mob 表**时发生。表在、目标怪不在表里 → 0，
      // 否则「打了 50 只猕猴」会把「打 5 条竹叶青」判成完成
      const perMob = src.kills
      const hasPerMob = !!perMob && typeof perMob === 'object' && !Array.isArray(perMob)
      got = hasPerMob ? countIn(perMob, target) : countIn(src.stats, 'kills')
      break
    }
    case 'collect':
      got = countIn(src.items, o.target ?? '')
      break
    case 'talk':
      got = idCount(src.talked, o.target ?? '')
      break
    case 'explore':
      got = idCount(src.visited, o.target ?? '')
      break
    default:
      return zero
  }
  // 封顶：背包里 12 份竹笋、目标 8 份时 UI 该显示 8/8，不是 12/8
  return { got: Math.min(got, need), need }
}

/** 整条任务的进度。未知任务/坏输入返回零进度且 done=false */
export function storyQuestProgress(
  id: unknown, input: StoryProgressInput | unknown,
): StoryQuestProgress {
  const def = storyQuestOf(id)
  if (!def) return { id: null, got: 0, need: 0, done: false }
  const p = storyObjectiveProgress(def.objective, input)
  return { id: def.id, got: p.got, need: p.need, done: p.need > 0 && p.got >= p.need }
}
