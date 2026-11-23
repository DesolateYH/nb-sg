import { TICK_RATE } from './constants'
import { WORLD_EVENT_SPELL_S } from './worldEvent'

/**
 * 世界事件倒计时 —— 距下一场世界事件还有多少秒。
 *
 * worldEventStatus 报「这场剩多久」，这里补「下一场还有多久来」的视角；和
 * 事件本身一样从 tick 现算、不进协议、纯表现。⚠ 周期来自 worldEvent（demo 自创）。
 */
export function worldEventCountdown(tick: number): number {
  const period = TICK_RATE * WORLD_EVENT_SPELL_S
  if (!Number.isFinite(tick)) return WORLD_EVENT_SPELL_S
  const into = ((Math.floor(tick) % period) + period) % period
  return WORLD_EVENT_SPELL_S - Math.floor(into / TICK_RATE)
}
