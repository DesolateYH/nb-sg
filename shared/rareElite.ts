import { CENTER_X, CENTER_Y, TICK_RATE } from './constants'
import { MOBS, MOB_SPAWNS } from './mobs'

/**
 * 稀有精英 —— 世界内容里「稀有刷新」那一层。
 *
 * 六只守关精英本来就贴着谷壁，是「往外走」的理由。再叠一层：每个轮换周期
 * 从这六只里挑一只作为「本周稀有」，给它一个名号。它不改任何数值、不进协议、
 * 不动存档 —— 和天气/天色一样从 tick 现算，两端同值，纯表现。
 *
 * ⚠ 周期长度与名号规则都是 demo 自创：官方没有「稀有精英轮换」这套东西，
 * 这里只是给已有的六只精英一个「今天该去追哪只」的轮换目标。
 */

/** 多少秒换一只稀有精英。5 分钟：够跑一趟，又不至于一成不变 */
export const RARE_ELITE_CYCLE_S = 300

/** 六只精英的刷新点，按表顺序 —— 顺序即轮换顺序 */
const ELITES = MOB_SPAWNS.filter((s) => s.elite)
const ELITE_IDS = ELITES.map((s) => s.id)
const BY_ID = new Map(ELITES.map((s) => [s.id, s]))

/** 名号取方位 + 怪名，从坐标现算，不手抄一份 */
function nameOf(id: string): string {
  const sp = BY_ID.get(id)
  if (!sp) return ''
  const ew = sp.x >= CENTER_X ? '东' : '西'
  const ns = sp.y >= CENTER_Y ? '南' : '北'
  const mob = MOBS[sp.type]?.name ?? ''
  return `${ns}${ew}·${mob}`
}

/** 第几个周期。非有限 tick 当 0；负 tick 归一到非负，避免模出负下标 */
function cycleOf(tick: number): number {
  if (!Number.isFinite(tick)) return 0
  const period = TICK_RATE * RARE_ELITE_CYCLE_S
  return Math.floor(tick / period)
}

/** 这一刻稀有的是哪一只精英的刷新点 id。没有精英时返回 null */
export function rareEliteIdAt(tick: number): string | null {
  const n = ELITE_IDS.length
  if (n === 0) return null
  const c = cycleOf(tick)
  const idx = ((c % n) + n) % n
  return ELITE_IDS[idx]
}

/** 这一刻的稀有精英：id + 名号。空表返回 null */
export function rareEliteAt(tick: number): { spawnId: string; name: string } | null {
  const id = rareEliteIdAt(tick)
  if (id === null) return null
  return { spawnId: id, name: rareEliteName(id) }
}

/** 某只精英的名号。未知 id 与原型链键返回空串 */
export function rareEliteName(spawnId: string): string {
  if (typeof spawnId !== 'string' || !BY_ID.has(spawnId)) return ''
  return nameOf(spawnId)
}

/** 这一刻这一只是不是稀有精英 */
export function isRareElite(tick: number, spawnId: string): boolean {
  if (typeof spawnId !== 'string') return false
  return rareEliteIdAt(tick) === spawnId
}
