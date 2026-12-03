import { MAP_W } from '../../shared/constants'
import { distanceLabel } from './navHints'

/**
 * 地图规模读数：一段世界距离占全图宽的比例。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：「120 步」单独看没有参照，玩家读不出它在 9600 见方的图上算近还是算远。
 * 给出占全图宽的百分比，就把步数放进整张图的尺度里。
 *
 * ⚠ 只按宽度（一维）算，不看面积；文案与一位小数是 demo 自创。
 */

/** 距离占全图宽的比例，夹在 [0, 1]；负数与非有限输入为 0 */
export function mapSpanFraction(units: number): number {
  if (!Number.isFinite(units) || units <= 0) return 0
  return Math.min(1, units / MAP_W)
}

/** 「960 步，约占全图的 10.0%」；坏输入返回空串（与 distanceLabel 同口径） */
export function mapSpanText(units: number): string {
  const label = distanceLabel(units)
  if (!label) return ''
  const pct = (mapSpanFraction(units) * 100).toFixed(1)
  return `${label}，约占全图的 ${pct}%`
}
