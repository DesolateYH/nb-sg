/**
 * 战力评分（demo 自创）。
 *
 * 一个可比的单一数字，让玩家直观看出「换上这件装备我是变强还是变弱」，
 * 也给未来的排行榜/匹配一个不用新增存档字段的读数。
 * 权重与档位都是 demo 自创，纯数据、不进协议。
 */

import { EQUIP_PARTS, equipOf, type Equipped } from './equip'
import { EQUIP_SETS } from './equipEffect'

/** 战力档位名 */
export type GearTier = '粗糙' | '精良' | '卓越'

/** 从已穿装备汇总战力：等级权重 + 属性加成 + 成套奖励。脏输入为 0 */
export function gearScoreOf(equipped: Equipped): number {
  if (!equipped || typeof equipped !== 'object') return 0
  let score = 0
  for (const part of EQUIP_PARTS) {
    const id = equipped[part]
    if (typeof id !== 'string') continue
    const def = equipOf(id)
    if (!def || def.part !== part) continue
    const bonus = def.bonus
    const attrSum = (bonus.wuli ?? 0) + (bonus.zhili ?? 0)
      + (bonus.tizhi ?? 0) + (bonus.minjie ?? 0)
    score += def.level * 10 + attrSum * 2
  }
  // 套装额外加分，凑齐一套值得在评分里看出来
  for (const set of EQUIP_SETS) {
    const complete = (Object.keys(set.pieces) as (typeof EQUIP_PARTS)[number][])
      .every((part) => equipped[part] === set.pieces[part])
    if (complete) score += 20
  }
  return Number.isFinite(score) && score > 0 ? Math.round(score) : 0
}

/** 战力档位：<500 粗糙、<5000 精良、其余卓越 */
export function gearScoreTier(score: number): GearTier {
  const s = Number.isFinite(score) && score > 0 ? score : 0
  if (s < 500) return '粗糙'
  if (s < 5000) return '精良'
  return '卓越'
}
