/**
 * 海拔所在带名，复用 skyIslands 的 altitudeBand。
 */
import { altitudeBand } from '../world/skyIslands'

export function islandAdvice(alt: unknown): string {
  if (typeof alt !== 'number' || !Number.isFinite(alt)) return ''
  return altitudeBand(alt)?.name ?? ''
}
