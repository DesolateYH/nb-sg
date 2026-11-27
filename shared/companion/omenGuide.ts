/**
 * 某天气在某地带的预兆文案，复用 world/weatherOmen。
 */
import { omenFor } from '../world/weatherOmen'

export function omenGuide(weather: unknown, terrain: unknown): string {
  if (typeof weather !== 'string' || typeof terrain !== 'string') return ''
  return omenFor(weather, terrain)
}
