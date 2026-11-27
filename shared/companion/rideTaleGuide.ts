/**
 * 两地之间的旅途文案，复用 world/travelTale。
 */
import { rideTale } from '../world/travelTale'

export function rideTaleGuide(from: unknown, to: unknown): string {
  if (typeof from !== 'string' || typeof to !== 'string') return ''
  return rideTale(from, to)
}
