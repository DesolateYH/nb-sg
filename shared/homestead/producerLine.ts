/**
 * 产出说明一行（纯派生，家园建筑的悬浮提示用）。
 *
 * 「良田每 N 秒出 M 份竹笋」：周期由 productionCycleS（含风水）现算，产量由
 * producerYield（含加成）现算。非产出建筑、空建筑、产量为 0 时给空串。
 * 不进协议、不进存档。
 */
import { ITEMS } from '../items'
import { buildingDef, isProducer } from './catalog'
import { producerYield, productionCycleS } from './production'
import type { PlacedBuilding } from './types'

export function producerLine(
  p: PlacedBuilding | null | undefined,
  bonusPermille: number,
  fengshuiPermille: number,
): string {
  if (!p || typeof p !== 'object') return ''
  const d = buildingDef(p.id)
  if (!d || !isProducer(p.id)) return ''
  const cycle = productionCycleS(p, fengshuiPermille)
  if (cycle <= 0) return ''
  const y = producerYield(p, bonusPermille)
  if (y.count <= 0) return ''
  return `${d.name}每 ${cycle} 秒出 ${y.count} 份${ITEMS[y.item].name}`
}
