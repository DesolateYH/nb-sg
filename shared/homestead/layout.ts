import {
  HOMESTEAD_PLOT_W,
  HOMESTEAD_PLOT_H,
  HOMESTEAD_MAX_LEVEL,
  buildingDef,
} from './catalog'
import type {
  BuildingDef,
  HomesteadBuildingId,
  HomesteadLayout,
  PlacedBuilding,
} from './types'

/**
 * 布局校验 —— 一栋建筑占哪几格、能不能摆、摆下去、拆掉。
 *
 * 全部是纯函数：输入一份布局，输出新布局或判定结果，**不改入参**。
 * 布局不进协议/存档，两端各算各的；服务端若将来要认它，也只需复用同一份函数。
 *
 * 所有外部输入（坐标、id、坏布局）都先收窄再算 —— 家园面板的数据可能来自
 * 一段旧存档或手写配置，NaN 坐标不该让整块地判定失效。
 */

export interface GridRect {
  gx: number
  gy: number
  w: number
  h: number
}

export interface PlaceCheck {
  ok: boolean
  /** 失败原因。带上撞上的建筑名，玩家才知道往哪儿挪 */
  reason: string
}

/**
 * 家园等级对应解锁的地块区域。
 *
 * 1 级只给中心 6×6，2 级 8×8，3 级 10×10，4 级起整块 12×12 ——
 * 一圈一圈往外放，是「扩张」这件事在网格上的全部表现。
 */
export function unlockedRect(level: number): GridRect {
  const lv = Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1
  const pad = Math.max(0, 4 - Math.min(lv, HOMESTEAD_MAX_LEVEL))
  return {
    gx: pad,
    gy: pad,
    w: HOMESTEAD_PLOT_W - pad * 2,
    h: HOMESTEAD_PLOT_H - pad * 2,
  }
}

/** 安全整数坐标才算数。Infinity / NaN / 小数 / 越界字符串一律拒绝 */
const validCell = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v)

/** 坏布局的 buildings 当作空表。不抛异常、不改入参 */
const buildingsOf = (layout: HomesteadLayout | null | undefined): readonly PlacedBuilding[] =>
  layout && typeof layout === 'object' && Array.isArray(layout.buildings) ? layout.buildings : []

/** 从目录取占地面积；未知 id / 坏条目返回 null */
export function rectOf(p: PlacedBuilding | null | undefined): GridRect | null {
  if (!p || typeof p !== 'object') return null
  const d: BuildingDef | null = buildingDef(p.id)
  if (!d) return null
  if (!validCell(p.gx) || !validCell(p.gy)) return null
  return { gx: p.gx, gy: p.gy, w: d.w, h: d.h }
}

/** 半开区间[x, x+w)：共边不算重叠，包含算重叠 */
export function rectsOverlap(a: GridRect, b: GridRect): boolean {
  return a.gx < b.gx + b.w && b.gx < a.gx + a.w
    && a.gy < b.gy + b.h && b.gy < a.gy + a.h
}

/** a 是否完全落在 outer 内 */
const inside = (a: GridRect, outer: GridRect): boolean =>
  a.gx >= outer.gx && a.gy >= outer.gy
  && a.gx + a.w <= outer.gx + outer.w
  && a.gy + a.h <= outer.gy + outer.h

/** 某格子里站的是哪栋建筑。坏条目跳过，不抛异常 */
export function buildingAt(layout: HomesteadLayout | null | undefined, gx: number, gy: number): PlacedBuilding | null {
  if (!validCell(gx) || !validCell(gy)) return null
  for (const p of buildingsOf(layout)) {
    const r = rectOf(p)
    if (r && gx >= r.gx && gx < r.gx + r.w && gy >= r.gy && gy < r.gy + r.h) return p
  }
  return null
}

/** 能不能把这栋建筑摆在 (gx, gy)。失败时 reason 说清原因 */
export function canPlace(
  layout: HomesteadLayout | null | undefined,
  id: HomesteadBuildingId,
  gx: number,
  gy: number,
  level: number,
): PlaceCheck {
  const d = buildingDef(id)
  if (!d) return { ok: false, reason: '未知建筑' }
  if (!validCell(gx) || !validCell(gy)) return { ok: false, reason: '坐标非法' }
  const rect: GridRect = { gx, gy, w: d.w, h: d.h }
  if (!inside(rect, unlockedRect(level))) return { ok: false, reason: '超出已解锁的地块' }
  for (const p of buildingsOf(layout)) {
    const other = rectOf(p)
    if (!other || !rectsOverlap(rect, other)) continue
    const name = buildingDef(p.id)?.name ?? '已有建筑'
    return { ok: false, reason: `与${name}重叠` }
  }
  return { ok: true, reason: '' }
}

/** 摆一栋下去，新建筑从 1 级起。摆不下返回 null，原布局不变 */
export function place(
  layout: HomesteadLayout | null | undefined,
  id: HomesteadBuildingId,
  gx: number,
  gy: number,
  level: number,
): HomesteadLayout | null {
  if (!canPlace(layout, id, gx, gy, level).ok) return null
  const base = layout && typeof layout === 'object' ? layout : { buildings: [], expansions: 0 }
  const old = Array.isArray(base.buildings) ? base.buildings : []
  return {
    ...base,
    buildings: [...old, { id, gx, gy, level: 1 }],
  }
}

/** 拆掉覆盖 (gx, gy) 的那栋。没命中时原对象原样返回 */
export function removeAt(
  layout: HomesteadLayout | null | undefined,
  gx: number,
  gy: number,
): { layout: HomesteadLayout; removed: PlacedBuilding | null } {
  const old = buildingsOf(layout)
  const hit = buildingAt(layout, gx, gy)
  if (!hit) {
    const fallback: HomesteadLayout = layout && typeof layout === 'object' && Array.isArray(layout.buildings)
      ? layout
      : { buildings: [], expansions: 0 }
    return { layout: fallback, removed: null }
  }
  const i = old.indexOf(hit)
  return {
    layout: {
      ...(layout as HomesteadLayout),
      buildings: [...old.slice(0, i), ...old.slice(i + 1)],
    },
    removed: hit,
  }
}

/** 已占用格数。坏条目跳过 */
export function occupiedCells(layout: HomesteadLayout | null | undefined): number {
  let n = 0
  for (const p of buildingsOf(layout)) {
    const r = rectOf(p)
    if (r) n += r.w * r.h
  }
  return n
}
