/**
 * 骑乘收益：按距离与基础移速算省下几秒。倍率来自 travel 的 mountSpeedMul。
 */
import { mountSpeedMul } from '../travel'

export function mountAdvice(distance: unknown, speed: unknown): { mul: number; saveS: number } {
  const mul = mountSpeedMul()
  if (typeof distance !== 'number' || !Number.isFinite(distance) || distance <= 0) return { mul, saveS: 0 }
  if (typeof speed !== 'number' || !Number.isFinite(speed) || speed <= 0) return { mul, saveS: 0 }
  const save = distance / speed - distance / (speed * mul)
  return { mul, saveS: Number.isFinite(save) ? save : 0 }
}
