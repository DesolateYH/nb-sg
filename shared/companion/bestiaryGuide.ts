/**
 * 某一带的图鉴条目（怪 → 材料），复用 zoneBestiary。
 */
import { zoneBestiary } from '../zoneBestiary'
import type { Terrain } from '../map'

const ZONES: readonly string[] = ['bamboo', 'creek', 'ruins', 'scree']

export function bestiaryGuide(terrain: unknown) {
  if (typeof terrain !== 'string' || !ZONES.includes(terrain)) return null
  return zoneBestiary(terrain as Terrain)
}
