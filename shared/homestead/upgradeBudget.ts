/**
 * 升级总预算（纯派生，家园页「还要花多少五铢才能全部升完」）。
 *
 * 逐栋把未满级建筑升到下一级的成本（upgradeCost(id, 当前级)）加总，并数出参与的栋数。
 * 未知建筑、等级非法或已满级的跳过。不进协议、不进存档，不检查家园等级门槛，
 * 只算成本本身。
 */
import { maxBuildingLevel, upgradeCost } from './upgrade'
import type { HomesteadLayout } from './types'

export interface UpgradeBudget {
  total: number
  count: number
}

export function upgradeBudget(layout: HomesteadLayout | null | undefined): UpgradeBudget {
  if (!layout || !Array.isArray(layout.buildings)) return { total: 0, count: 0 }
  let total = 0
  let count = 0
  for (const p of layout.buildings) {
    if (!p || typeof p !== 'object') continue
    const max = maxBuildingLevel(p.id)
    if (max === 0) continue
    if (!Number.isSafeInteger(p.level) || p.level < 1 || p.level >= max) continue
    total += upgradeCost(p.id, p.level)
    count++
  }
  return { total, count }
}
