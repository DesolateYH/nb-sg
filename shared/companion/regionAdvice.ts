/**
 * 地域建议：当前等级该去哪一带、危险几星。复用 zoneForLevel / zoneDanger。
 */
import { zoneForLevel } from '../zoneForLevel'
import { zoneDangerStars, zoneDangerText } from '../zoneDanger'
import type { Terrain } from '../map'

export function regionAdvice(level: unknown): { terrain: Terrain | ''; stars: number; text: string } {
  if (typeof level !== 'number' || !Number.isFinite(level) || level < 1) return { terrain: '', stars: 0, text: '' }
  const t = zoneForLevel(level)
  return { terrain: t, stars: zoneDangerStars(t), text: zoneDangerText(t) }
}
