import { WAYSTATIONS } from './waystation'
import type { Stats } from './stats'

/**
 * 成就。
 *
 * 玩到 25 级、招式学满之后，「还能干什么」这个问题没有答案：战绩页有四个
 * 一直在涨的数，但**没有一个数说过「你做到了什么」**。成就把那几个数切成
 * 一段一段能读出来的目标。
 *
 * **整套是纯派生的：不进协议、不进存档。** 判据全部来自客户端已经有的东西
 * （等级、战绩四项、踏勘过的驿站），所以 `achievementsOf(...)` 是纯函数，
 * 两端各算各的 —— 和「属性从 level 现算」「天色从 tick 现算」是同一套论证。
 *
 * 代价是**没有「解锁那一刻」的服务端记录**：换台机器重登时它照样算得出来
 * （数据都在存档里），但服务端不知道你什么时候拿到的。这个 demo 不需要那个。
 * 「刚拿到」那一下的提示由客户端自己 diff 出来（见 GameScene）。
 */

export interface Achievement {
  id: string
  name: string
  /** 一句话说清怎么拿。**必须写死数字** —— 「打很多怪」不是一个目标 */
  desc: string
  /** 当前进度与目标。UI 画进度条用；已达成时 got >= need */
  progress: (v: AchieveInput) => { got: number; need: number }
}

export interface AchieveInput {
  level: number
  stats: Stats
  /** 踏勘过的驿站 id */
  visited: readonly string[]
}

const at = (got: number, need: number) => ({ got: cleanCount(got), need })

/**
 * 计数净化：NaN / 无穷 / 负数一律归零，小数截到整数。
 * AchieveInput 是纯派生输入（客户端拼的），坏数值不该造出一条假进度 ——
 * `NaN >= need` 为 false 是侥幸对的，但 UI 拿到 got = NaN 会画出 NaN 的进度条。
 */
const cleanCount = (v: number) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0)

/**
 * 踏勘过的**真驿站**数。与客户端顶部的 visitedCount 同一条判据：
 * 对着 WAYSTATIONS 过滤，而不是数 v.visited.length —— 后者会把重复 id
 * 与未知 id 都算成一座驿站。
 */
const stationCount = (v: AchieveInput) => {
  const visited: readonly unknown[] = Array.isArray(v.visited) ? v.visited : []
  return WAYSTATIONS.filter((w) => visited.includes(w.id)).length
}

/**
 * 十一条。按「等级 / 战斗 / 探索 / 一条硬的」四组排，读下来是一条路线。
 *
 * ⚠ 门槛全是 demo 自创。挑的量级：每一条都对应「玩了多久」的一个自然节点
 * ——5 级是第一次学到新招、200 杀是刷了一晚上、走遍九座驿站是把图跑遍。
 */
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'lv5', name: '初出茅庐', desc: '升到 5 级', progress: (v) => at(v.level, 5) },
  { id: 'lv15', name: '崭露头角', desc: '升到 15 级', progress: (v) => at(v.level, 15) },
  { id: 'lv25', name: '名震巴郡', desc: '升到 25 级', progress: (v) => at(v.level, 25) },

  { id: 'kill50', name: '除害', desc: '累计击杀 50 只', progress: (v) => at(v.stats.kills, 50) },
  { id: 'kill200', name: '百人斩', desc: '累计击杀 200 只', progress: (v) => at(v.stats.kills, 200) },
  { id: 'elite1', name: '会一会守关的', desc: '打死 1 只守关精英', progress: (v) => at(v.stats.elites, 1) },
  { id: 'elite10', name: '镇关', desc: '打死 10 只守关精英', progress: (v) => at(v.stats.elites, 10) },

  { id: 'bounty5', name: '跑腿', desc: '交差 5 张悬赏', progress: (v) => at(v.stats.bounties, 5) },
  // 探索成就：踏勘数分三档，给「走遍巴郡」那条长目标补两级台阶。
  // 与 visit5 同一条 stationCount 判据，3/5/7 座各一级。
  { id: 'visit3', name: '初探', desc: '走到过 3 座驿站', progress: (v) => at(stationCount(v), 3) },
  { id: 'visit5', name: '踏勘', desc: '走到过 5 座驿站', progress: (v) => at(stationCount(v), 5) },
  { id: 'visit7', name: '行远', desc: '走到过 7 座驿站', progress: (v) => at(stationCount(v), 7) },
  {
    id: 'visitAll',
    name: '走遍巴郡',
    desc: `走到过全部 ${WAYSTATIONS.length} 座驿站`,
    progress: (v) => at(stationCount(v), WAYSTATIONS.length),
  },

  /**
   * 唯一一条**会掉回去**的：死一次就归零。
   * 别的成就都是单调增的，这一条是故意的例外 —— 它要表达的是「一次都没死」，
   * 而那件事本来就是可以被打破的。UI 上因此不能只画「已达成 / 未达成」，
   * 得画进度（`0 / 100` 与 `100 / 100` 之间有意义）。
   */
  {
    id: 'noDeath',
    name: '未尝一败',
    desc: '一次都没死过，且击杀满 100',
    progress: (v) => at(v.stats.deaths === 0 ? v.stats.kills : 0, 100),
  },
]

/** 输入是否是合法的 AchieveInput。缺字段 / 非有限值一律不当作进度来源 */
function validInput(v: unknown): v is AchieveInput {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (!Number.isFinite(o.level)) return false
  if (!o.stats || typeof o.stats !== 'object' || Array.isArray(o.stats)) return false
  const s = o.stats as Record<string, unknown>
  for (const k of ['kills', 'elites', 'deaths', 'bounties'] as const) {
    if (!Number.isFinite(s[k])) return false
  }
  if (!Array.isArray(o.visited) && o.visited !== undefined) return false
  return true
}

/** 这一条拿到了吗 */
export function achieved(a: Achievement, v: AchieveInput): boolean {
  if (!validInput(v)) return false
  const p = a.progress(v)
  return Number.isFinite(p.got) && Number.isFinite(p.need) && p.got >= p.need
}

/** 已达成的 id 集合。客户端 diff 它来报「刚拿到」 */
export function achievedIds(v: AchieveInput): string[] {
  if (!validInput(v)) return []
  return ACHIEVEMENTS.filter((a) => achieved(a, v)).map((a) => a.id)
}

/** 拿到几条 / 共几条。人物页标题那一行 */
export function achieveCount(v: AchieveInput): { got: number; all: number } {
  if (!validInput(v)) return { got: 0, all: ACHIEVEMENTS.length }
  return { got: achievedIds(v).length, all: ACHIEVEMENTS.length }
}
