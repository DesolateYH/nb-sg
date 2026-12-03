/**
 * 家园页的纯数据视图：状态读数、已建清单、可建清单、第一个空位。
 *
 * 画法在 Menu.ts（DOM），规则在 shared/homestead/*（两端同值）。
 * 这里只把布局 + 五铢拼成「玩家能读的一行行」，不判合法性、不改状态。
 */
import { BUILDING_DEFS, buildingDef, isBuildingId } from '../../shared/homestead/catalog'
import { homesteadLevel, prosperity } from '../../shared/homestead/expansion'
import { canPlace, occupiedCells, rectOf, unlockedRect } from '../../shared/homestead/layout'
import { maxBuildingLevel, upgradeCost } from '../../shared/homestead/upgrade'
import type { HomesteadBuildingId, HomesteadLayout } from '../../shared/homestead/types'

export interface HomesteadStatus {
  level: number
  prosperity: number
  expansions: number
  used: number
  /** 已解锁格数（level 决定 6×6 → 12×12） */
  area: number
}

export function homesteadStatus(layout: HomesteadLayout | null | undefined): HomesteadStatus {
  const lv = homesteadLevel(layout)
  const r = unlockedRect(lv)
  return {
    level: lv,
    prosperity: prosperity(layout),
    expansions: layout && Number.isSafeInteger(layout.expansions) ? layout.expansions : 0,
    used: occupiedCells(layout),
    area: r.w * r.h,
  }
}

export interface HomesteadPlacedRow {
  id: HomesteadBuildingId
  name: string
  gx: number
  gy: number
  level: number
  maxLevel: number
  /** 升到下一级要多少五铢；满级为 0 */
  upgradeCost: number
  canUpgrade: boolean
}

/** 已建清单。坏条目由 rectOf 过滤，不抛错 */
export function homesteadPlacedRows(
  layout: HomesteadLayout | null | undefined,
): HomesteadPlacedRow[] {
  const home = homesteadLevel(layout)
  const out: HomesteadPlacedRow[] = []
  if (!layout || !Array.isArray(layout.buildings)) return out
  for (const p of layout.buildings) {
    const r = rectOf(p)
    const d = buildingDef(p?.id)
    if (!r || !d) continue
    const max = maxBuildingLevel(d.id)
    out.push({
      id: d.id,
      name: d.name,
      gx: r.gx,
      gy: r.gy,
      level: p.level,
      maxLevel: max,
      upgradeCost: p.level < max ? upgradeCost(d.id, p.level) : 0,
      canUpgrade: p.level < max && home >= p.level + 1,
    })
  }
  return out
}

export interface HomesteadOptionRow {
  id: HomesteadBuildingId
  name: string
  cost: number
  w: number
  h: number
  affordable: boolean
  /** 当前布局里还有没有能摆下它的空位 */
  room: boolean
}

/** 建筑目录 × 当前布局。affordable 只看钱，room 只看空间 */
export function homesteadCatalogRows(
  layout: HomesteadLayout | null | undefined,
  wuzhu: number,
): HomesteadOptionRow[] {
  const money = typeof wuzhu === 'number' && Number.isFinite(wuzhu) ? wuzhu : 0
  return BUILDING_DEFS.map((d) => ({
    id: d.id,
    name: d.name,
    cost: d.cost,
    w: d.w,
    h: d.h,
    affordable: money >= d.cost,
    room: firstFreeCell(layout, d.id) !== null,
  }))
}

/** 从左上往右下扫第一个能摆下的格子。找不到给 null */
export function firstFreeCell(
  layout: HomesteadLayout | null | undefined,
  id: unknown,
): { gx: number; gy: number } | null {
  if (!isBuildingId(id)) return null
  const lv = homesteadLevel(layout)
  for (let gy = 0; gy < 12; gy++) {
    for (let gx = 0; gx < 12; gx++) {
      if (canPlace(layout, id as HomesteadBuildingId, gx, gy, lv).ok) return { gx, gy }
    }
  }
  return null
}
