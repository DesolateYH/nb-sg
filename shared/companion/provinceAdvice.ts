/**
 * 当前所在域、定位串与相对中州的方位。复用 worldBounds / worldBoundsView。
 */
import { provinceAt } from '../world/worldBounds'
import { provinceDisplayName, formatWorldCoord, compassBearing } from '../world/worldBoundsView'

export function provinceAdvice(x: unknown, y: unknown) {
  if (typeof x !== 'number' || !Number.isFinite(x) || typeof y !== 'number' || !Number.isFinite(y)) {
    return { name: '', coord: '', bearing: '' }
  }
  const p = provinceAt(x, y)
  return {
    name: p ? provinceDisplayName(p) : '',
    coord: formatWorldCoord(x, y),
    bearing: compassBearing(4800, 4800, x, y),
  }
}
