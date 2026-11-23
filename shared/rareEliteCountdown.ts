import { TICK_RATE } from './constants'
import { RARE_ELITE_CYCLE_S } from './rareElite'

/**
 * 稀有精英轮换倒计时 —— 距下一只还有多少秒。
 *
 * rareEliteAt 说这一刻稀有的是哪只，玩家还想知道「还有多久换一只」。和事件
 * 倒计时一样从 tick 现算、不进协议、纯表现。⚠ 周期来自 rareElite（demo 自创）。
 */
export function rareEliteCountdown(tick: number): number {
  const period = TICK_RATE * RARE_ELITE_CYCLE_S
  if (!Number.isFinite(tick)) return RARE_ELITE_CYCLE_S
  const into = ((Math.floor(tick) % period) + period) % period
  return RARE_ELITE_CYCLE_S - Math.floor(into / TICK_RATE)
}
