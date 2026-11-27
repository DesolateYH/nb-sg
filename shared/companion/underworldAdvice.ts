/**
 * 幽墟第几层的名字，复用 underworld 的 layerOf。
 */
import { layerOf } from '../world/underworld'

export function underworldAdvice(index: unknown): string {
  if (typeof index !== 'number' || !Number.isInteger(index)) return ''
  return layerOf(index)?.name ?? ''
}
