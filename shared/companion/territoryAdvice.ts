/**
 * 此刻某域的占领方，复用 factionTerritory 的领地判据。
 */
import { territoryHoldAt } from '../world/factionTerritory'

export function territoryAdvice(id: unknown, tick: unknown): string {
  if (typeof id !== 'string' || typeof tick !== 'number' || !Number.isInteger(tick) || tick < 0) return ''
  return territoryHoldAt(id, tick)?.holder ?? ''
}
