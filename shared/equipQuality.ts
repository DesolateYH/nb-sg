/**
 * 装备品质档。
 *
 * 官方品质顺序「白 < 绿 < 蓝 < 紫 < 黄 < 橙 < 红」已核实
 *（docs/superpowers/reference/qq-sanguo-official-data.md §4.5），但**每档的
 * 属性倍率官方从不公布**，下面是 demo 自创的缩放，不假称还原。
 *
 * 纯数据、不进协议：调用方拿装备加成与品质现算放大后的属性。
 */

import { type Attrs } from './attrs'

export type EquipQuality = 'white' | 'green' | 'blue' | 'purple' | 'yellow' | 'orange' | 'red'

/** 官方顺序（§4.5 已核实），低→高 */
export const QUALITY_ORDER: readonly EquipQuality[] = [
  'white', 'green', 'blue', 'purple', 'yellow', 'orange', 'red',
]

/** 各档属性倍率（demo 自创）。白装 1 倍，逐档升高 */
const MULTIPLIERS: Record<EquipQuality, number> = {
  white: 1,
  green: 1.15,
  blue: 1.3,
  purple: 1.5,
  yellow: 1.8,
  orange: 2.2,
  red: 2.7,
}

/** 品质倍率。未知品质按白装（1 倍）处理 */
export function qualityMultiplier(q: EquipQuality): number {
  if (typeof q !== 'string' || !Object.prototype.hasOwnProperty.call(MULTIPLIERS, q)) return 1
  return MULTIPLIERS[q]
}

/** 按品质放大一份属性加成，逐条向下取整。脏属性按 0 处理 */
export function applyQuality(bonus: Attrs, q: EquipQuality): Attrs {
  const mul = qualityMultiplier(q)
  const o = bonus && typeof bonus === 'object'
    ? (bonus as unknown as Record<string, unknown>) : {}
  const scale = (v: unknown): number => {
    const n = typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0
    const scaled = n * mul
    return Number.isFinite(scaled) ? Math.floor(scaled) : 0
  }
  return {
    wuli: scale(o.wuli),
    zhili: scale(o.zhili),
    tizhi: scale(o.tizhi),
    minjie: scale(o.minjie),
  }
}
