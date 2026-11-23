import { TICK_RATE } from './constants'
import { MOBS, MOB_SPAWNS } from './mobs'
import type { MobType } from './types'

/**
 * 世界 BOSS —— 把「守关躁动」那层世界事件从叙事升级为玩法。
 *
 * 六只守关精英本来贴着谷壁、独占装备掉落，但它们是常驻的：什么时候去打
 * 都一样。世界 BOSS 给这件事加一个时间窗 —— 每隔一轮，从六只里点一只当
 * 「此刻的世界首领」，血/经验/掉落都按倍率抬高，只在窗口里存在。
 *
 * 时刻表从 tick 现算，和天气/稀有精英同一套论证：**不进协议、不落存档**。
 * 服务端据它决定刷哪只、倍率多少；客户端据同一个 tick 画同一只的名字与光环。
 * 它复用已有的刷怪点与掉落表，不新增字段、不新增协议消息。
 *
 * ⚠ 周期、窗口、倍率、轮换规则全部 demo 自创：官方没有世界 BOSS 系统。
 * 量级压在"值得为它跑一趟"：血 ×3、经验 ×5、掉落滚三遍。
 */

export const WORLD_BOSS = {
  /** 一轮多长（秒）。10 分钟：够组织一次，不会天天有 */
  cycleS: 300,
  /** 一轮里 BOSS 存在多久（秒）。90 秒：打一趟的量级 */
  activeS: 90,
  /** 每隔几轮才开一次（偶数轮开） */
  everyNCycles: 2,
  hpMul: 3,
  expMul: 5,
  dropRolls: 3,
} as const

export interface WorldBoss {
  /** 稳定 id，同一窗口内不变 */
  id: string
  spawnId: string
  name: string
  mobType: MobType
  x: number
  y: number
  hpMul: number
  expMul: number
  dropRolls: number
}

const ELITES = MOB_SPAWNS.filter((s) => s.elite)

/** 把可能为负的轮次折回非负域，保证 id 与轮换稳定 */
function cycleOf(tick: number): number {
  const period = TICK_RATE * WORLD_BOSS.cycleS
  const raw = Math.floor(tick / period)
  return ((raw % 1e9) + 1e9) % 1e9
}

/** 这一刻是不是 BOSS 窗口 */
export function isWorldBossTime(tick: number): boolean {
  if (!Number.isFinite(tick)) return false
  const cycle = cycleOf(tick)
  if (cycle % WORLD_BOSS.everyNCycles !== 0) return false
  const period = TICK_RATE * WORLD_BOSS.cycleS
  const t = Math.floor(tick)
  const into = ((t % period) + period) % period
  return into < TICK_RATE * WORLD_BOSS.activeS
}

/**
 * 这一刻的世界 BOSS；不在窗口里返回 null。
 * 坏 tick 返回 null（不是抛），与天气/稀有精英同一守门风格。
 */
export function worldBossAt(tick: number): WorldBoss | null {
  if (!isWorldBossTime(tick)) return null
  const cycle = cycleOf(tick)
  // 隔轮开，所以轮次除以 2 后再轮换六只，确保能走遍全部精英
  const idx = Math.floor(cycle / WORLD_BOSS.everyNCycles) % ELITES.length
  const sp = ELITES[idx]
  if (!sp) return null
  const mob = MOBS[sp.type]
  return {
    id: `boss-${cycle}-${sp.id}`,
    spawnId: sp.id,
    name: `世界首领·${mob?.name ?? ''}`,
    mobType: sp.type,
    x: sp.x,
    y: sp.y,
    hpMul: WORLD_BOSS.hpMul,
    expMul: WORLD_BOSS.expMul,
    dropRolls: WORLD_BOSS.dropRolls,
  }
}
