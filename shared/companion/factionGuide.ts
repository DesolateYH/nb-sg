/**
 * 当前地带归属阵营与阵营名，复用 factionContest。
 */
import { factionZoneAt, factionName } from '../factionContest'
import type { Terrain } from '../map'

export function factionGuide(tick: unknown, zone: unknown): { holder: string; name: string } {
  if (typeof tick !== 'number' || !Number.isFinite(tick) || typeof zone !== 'string') {
    return { holder: '', name: '' }
  }
  const h = factionZoneAt(tick, zone as Terrain)
  return h ? { holder: h.holder, name: factionName(h.holder) } : { holder: '', name: '' }
}
