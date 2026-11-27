/**
 * 时辰读数：一天分晨/昼/暮/夜四段，报当前段与剩余秒数。
 * ⚠ 分段边界 demo 自创。
 */
import { DAY_LENGTH_S, TICK_RATE } from '../constants'

export function timeAdvice(tick: unknown): { phase: string; remainS: number } {
  if (typeof tick !== 'number' || !Number.isFinite(tick) || tick < 0) return { phase: '', remainS: 0 }
  const s = Math.floor(tick / TICK_RATE) % DAY_LENGTH_S
  const phase = s < 120 ? '晨' : s < 240 ? '昼' : s < 360 ? '暮' : '夜'
  const bound = phase === '晨' ? 120 : phase === '昼' ? 240 : phase === '暮' ? 360 : DAY_LENGTH_S
  return { phase, remainS: bound - s }
}
