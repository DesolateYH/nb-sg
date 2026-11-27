/**
 * 驿站路线读数：起点到终点经过哪几站、总距离多少。复用 travel 的路网。
 */
import { routeBetween, pathLength } from '../travel'
import { isWaystationId } from '../waystation'

export function routeAdvice(from: unknown, to: unknown): { stops: string[]; length: number } {
  if (!isWaystationId(from) || !isWaystationId(to) || from === to) return { stops: [], length: 0 }
  const stops = routeBetween(from, to)
  return { stops, length: pathLength(stops) }
}
