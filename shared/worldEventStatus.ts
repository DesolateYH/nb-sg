import { TICK_RATE } from './constants'
import { WORLD_EVENT_SPELL_S, worldEventAt, worldEventName } from './worldEvent'

/**
 * 世界事件状态行 —— 「此刻世界上在发生什么，还剩多久」。
 *
 * worldEventAt 只说哪一场事件，玩家在读地图时还想知道「还剩多久换场」。
 * 和事件本身一样从 tick 现算、不进协议、纯表现：快照里有 tick，两端同值。
 *
 * ⚠ 文案与剩余秒数的口径都是 demo 自创（官方没有世界事件系统）。
 */
export function worldEventRemainS(tick: number): number {
  if (!Number.isFinite(tick)) return WORLD_EVENT_SPELL_S
  const period = TICK_RATE * WORLD_EVENT_SPELL_S
  const into = ((Math.floor(tick) % period) + period) % period
  return WORLD_EVENT_SPELL_S - Math.floor(into / TICK_RATE)
}

/** 一句可画的状态行。非有限 tick 退化成太平那一场，不漏 NaN */
export function worldEventStatusText(tick: number): string {
  const ev = worldEventAt(tick)
  return `${worldEventName(ev.id)} · 剩 ${worldEventRemainS(tick)} 秒`
}
