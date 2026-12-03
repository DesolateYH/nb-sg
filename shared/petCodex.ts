/**
 * 灵兽图鉴进度：按玩家持有的灵兽 id 现算点亮数、百分比与按五行的分行统计。
 *
 * 纯派生，不进协议、不进存档：持有列表由调用方从既有宠物实例收集。
 * 未知 id、原型链键与重复 id 一律不计入。
 * 计划调用方：宠物面板顶部的图鉴读数（尚未接线）。
 */
import { PET_IDS, PET_SPECIES, isPetId } from './pet'
import type { PetElement, PetId } from './pet'

/** 五行显示顺序。demo 自创 */
const ELEMENT_ORDER: readonly PetElement[] = ['shui', 'mu', 'bing', 'jin', 'huo', 'tu']

export interface PetCodexRow {
  readonly element: PetElement
  readonly lit: number
  readonly total: number
}

export interface PetCodexProgress {
  readonly lit: number
  readonly total: number
  /** 向下取整的整数百分比 */
  readonly percent: number
  readonly rows: readonly PetCodexRow[]
  readonly text: string
}

export function petCodexProgress(ownedIds: unknown): PetCodexProgress {
  const owned = new Set<PetId>()
  if (Array.isArray(ownedIds)) {
    for (const id of ownedIds) {
      if (isPetId(id)) owned.add(id)
    }
  }
  const total = PET_IDS.length
  const lit = owned.size
  const percent = Math.floor((lit * 100) / total)
  const rows: PetCodexRow[] = ELEMENT_ORDER.map((element) => {
    const ids = PET_IDS.filter((id) => PET_SPECIES[id].element === element)
    return {
      element,
      lit: ids.filter((id) => owned.has(id)).length,
      total: ids.length,
    }
  })
  return {
    lit,
    total,
    percent,
    rows,
    text: `灵兽图鉴 ${lit}/${total}（${percent}%）`,
  }
}
