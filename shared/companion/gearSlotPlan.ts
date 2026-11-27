/**
 * 装备补强建议：逐部位算「当前装备 vs 同等级可穿最好装备」的战力差。
 * 战力口径与 gearScoreOf 一致；⚠ 建议文案 demo 自创。
 */
import { EQUIP_PARTS, EQUIPS, equipOf, PART_NAME, type Equipped, type EquipPart } from '../equip'
import type { ItemId } from '../types'

export interface GearSlotGap { part: EquipPart; name: string; gap: number }

function defScore(id: ItemId): number {
  const d = equipOf(id)
  if (!d) return 0
  const b = d.bonus
  return d.level * 10 + ((b.wuli ?? 0) + (b.zhili ?? 0) + (b.tizhi ?? 0) + (b.minjie ?? 0)) * 2
}

/** 坏装备 / 坏等级返回空；gap 非负 */
export function gearSlotGaps(equipped: Equipped | null | undefined, level: unknown): GearSlotGap[] {
  if (!equipped || typeof equipped !== 'object' || !Number.isSafeInteger(level) || (level as number) < 1) return []
  return EQUIP_PARTS.map((part) => {
    let best = 0
    for (const id of Object.keys(EQUIPS) as ItemId[]) {
      const d = equipOf(id)
      if (!d || d.part !== part || d.level > (level as number)) continue
      best = Math.max(best, defScore(id))
    }
    const curId = equipped[part]
    const cur = typeof curId === 'string' ? defScore(curId as ItemId) : 0
    return { part, name: PART_NAME[part], gap: Math.max(0, best - cur) }
  })
}

export function gearSlotText(equipped: Equipped | null | undefined, level: unknown): string {
  const rows = gearSlotGaps(equipped, level)
  if (!rows.length) return ''
  const top = rows.slice().sort((a, b) => b.gap - a.gap)[0]
  return top.gap > 0 ? `优先补${top.name}（战力 +${top.gap}）` : '装备已齐'
}
