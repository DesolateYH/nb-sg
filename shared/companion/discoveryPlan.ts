/**
 * 下一处踏勘目标：离玩家最近的未踏勘驿站。复用 waystation 的现算判据。
 */
import { nearestUnvisitedWaystation } from '../waystation'

export function discoveryPlan(x: unknown, y: unknown, visited: unknown): string | null {
  if (typeof x !== 'number' || !Number.isFinite(x) || typeof y !== 'number' || !Number.isFinite(y)) return null
  const v = Array.isArray(visited) ? visited as string[] : []
  return nearestUnvisitedWaystation(x, y, v)?.id ?? null
}

export function discoveryPlanText(x: unknown, y: unknown, visited: unknown): string {
  const id = discoveryPlan(x, y, visited)
  return id ? `下一座驿站：${id}` : '驿站已踏勘完'
}
