import { MAP_H, MAP_W, TICK_RATE } from './constants'
import { weatherAt } from './weather'

/**
 * 雨天雷击 —— 天气影响玩法的第二个派生机制。
 *
 * 雷击不进协议、不落存档：天气从 tick 现算，雷击的落点/半径/伤害也全部从
 * 同一个 tick 派生，两端各算各的必然同值。服务端拿到 bolt 就能走现有的伤害
 * 结算与事件广播通道；客户端拿到同一个 tick 就能画同一道闪，不存在"服务器
 * 雷劈在东边、客户端闪在西边"。
 *
 * 落点用整数哈希（Math.imul，32 位精确）而不是 Math.sin —— 后者在不同引擎
 * 的末位可能有差异，而"两端同值"是整套设计的地基。哈希把落点限制在离图边
 * margin 的范围内，保证 anywhere 都在可通行地图内。
 *
 * ⚠ 间隔、窗口、半径、伤害、强度门槛全部 demo 自创：官方没有雷击系统。
 * 量级压在"躲得开、但挨一下记得住"：半径 130 与守关精英重击同档，伤害 24
 * 约等于初级怪两下。
 */

export const LIGHTNING = {
  /** 每隔多少秒一次落雷机会 */
  intervalS: 6,
  /** 一道雷持续几 tick（0.25 秒）。短到能躲，长到看得见 */
  windowTicks: 5,
  /** 雷击半径（世界 px），与守关精英重击同档 */
  radius: 130,
  /** 单次伤害（demo 自创） */
  damage: 24,
  /** 雨势至少多浓才落雷 —— 雨刚起、将收时不打 */
  minStrength: 0.5,
  /** 落点离图边至少留多少 px，避免劈在谷壁外 */
  margin: 400,
} as const

export interface LightningBolt {
  /** 稳定 id：同一道雷的每一 tick 都叫这个名字 */
  id: string
  x: number
  y: number
  radius: number
  damage: number
}

/** 32 位整数哈希，两端逐位一致 */
function hash(n: number): number {
  let h = Math.imul(n | 0, 0x9e3779b1) >>> 0
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0
  return h >>> 0
}

/**
 * 这一刻正在落的那道雷；没有就返回 null。
 * 非有限 tick 经 weatherAt 退成晴，自然没有雷。
 */
export function lightningAt(tick: number): LightningBolt | null {
  const w = weatherAt(tick)
  if (w.id !== 'rain' || w.strength < LIGHTNING.minStrength) return null
  if (!Number.isFinite(tick)) return null

  const t = Math.floor(tick)
  const period = TICK_RATE * LIGHTNING.intervalS
  const into = ((t % period) + period) % period
  if (into >= LIGHTNING.windowTicks) return null

  // 负 tick（历史时刻/回放）也要有合法 id：把负的落雷序号折回非负域，
  // 而不是让 `-28` 直接拼进 `bolt-` 得到 `bolt--28`。取模常数远大于一场
  // 游戏的 tick 数，所以在正常游玩区间内与直接 floor 完全同值。
  const raw = Math.floor(t / period)
  const index = ((raw % 1e9) + 1e9) % 1e9
  const h = hash(index)
  const spanX = MAP_W - 2 * LIGHTNING.margin
  const spanY = MAP_H - 2 * LIGHTNING.margin
  return {
    id: `bolt-${index}`,
    x: LIGHTNING.margin + (h % spanX),
    y: LIGHTNING.margin + ((h >>> 16) % spanY),
    radius: LIGHTNING.radius,
    damage: LIGHTNING.damage,
  }
}
