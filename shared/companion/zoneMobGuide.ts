/**
 * 某一带会出现哪些怪，复用 zoneMobMix。
 */
import { zoneMobMix } from '../zoneMobMix'
import type { Terrain } from '../map'
import type { MobType } from '../types'

const ZONES: readonly string[] = ['bamboo', 'creek', 'ruins', 'scree']

export function zoneMobGuide(terrain: unknown): MobType[] {
  if (typeof terrain !== 'string' || !ZONES.includes(terrain)) return []
  return zoneMobMix(terrain as Terrain)
}
