/**
 * 离海岸的距离与附近港口名，复用 coastline 的曲线派生。
 */
import { distanceToCoast, portsNear } from '../world/coastline'

export function coastAdvice(x: unknown, y: unknown): { dist: number; ports: string[] } {
  if (typeof x !== 'number' || !Number.isFinite(x) || typeof y !== 'number' || !Number.isFinite(y)) {
    return { dist: 0, ports: [] }
  }
  return { dist: distanceToCoast(x, y), ports: portsNear(x, y, 1000).map((p) => p.name) }
}
