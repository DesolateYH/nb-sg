/**
 * 是否在沙漠里与沙地行进阻力，复用 desertExpanse。
 */
import { inDesert, duneResistanceAt } from '../world/desertExpanse'

export function desertAdvice(x: unknown, y: unknown): { inside: boolean; resistance: number } {
  if (typeof x !== 'number' || !Number.isFinite(x) || typeof y !== 'number' || !Number.isFinite(y)) {
    return { inside: false, resistance: 0 }
  }
  return { inside: inDesert(x, y), resistance: duneResistanceAt(x, y) }
}
