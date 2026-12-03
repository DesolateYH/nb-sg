/**
 * 家园面板 / 地块的**纯数据图元**。
 *
 * 和 travelGuide.ts 同一条规矩：只算「画什么、画在哪」，不碰 Phaser，
 * 所以坐标能直接在 node 下单测。实际画法在 client/render/homestead.ts。
 * 数据全部从 shared/homestead/* 现算，不另存状态、不进协议。
 */

import { buildingDef } from '../../shared/homestead/catalog'
import { rectOf, type GridRect } from '../../shared/homestead/layout'
import { homesteadGuideLines, type HomesteadSummary } from '../../shared/homestead/summary'
import type { HomesteadLayout } from '../../shared/homestead/types'

/** 一格地多少像素。与角色比例同量级：3×3 的主宅正好是一个人物的几倍宽 */
export const DEFAULT_CELL_PX = 46

export interface LocalPoint { x: number; y: number }
export interface GridPoint { gx: number; gy: number }
export interface LocalRect extends LocalPoint { w: number; h: number }

const validInt = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v)
const cellPx = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : DEFAULT_CELL_PX

/** 网格坐标 → 地块局部像素（不含原点偏移，偏移由渲染层加） */
export function cellToScreen(gx: number, gy: number, px = DEFAULT_CELL_PX): LocalPoint {
  const s = cellPx(px)
  return { x: (validInt(gx) ? gx : 0) * s, y: (validInt(gy) ? gy : 0) * s }
}

/** 占地矩形 → 局部像素矩形。坏矩形返回 null */
export function rectToScreen(r: GridRect | null | undefined, px = DEFAULT_CELL_PX): LocalRect | null {
  if (!r || !validInt(r.gx) || !validInt(r.gy) || !validInt(r.w) || !validInt(r.h)) return null
  if (r.w <= 0 || r.h <= 0) return null
  const p = cellToScreen(r.gx, r.gy, px)
  const s = cellPx(px)
  return { x: p.x, y: p.y, w: r.w * s, h: r.h * s }
}

/** 预览要涂几格：按行优先枚举，顺序固定便于画法逐格试色 */
export function placementCells(r: GridRect | null | undefined): GridPoint[] {
  if (!r || !validInt(r.gx) || !validInt(r.gy) || !validInt(r.w) || !validInt(r.h)) return []
  if (r.w <= 0 || r.h <= 0) return []
  const out: GridPoint[] = []
  for (let gy = r.gy; gy < r.gy + r.h; gy++) {
    for (let gx = r.gx; gx < r.gx + r.w; gx++) out.push({ gx, gy })
  }
  return out
}

const CATEGORY_COLOR: Record<string, number> = {
  residence: 0xc94f3d,
  farm: 0x8fae52,
  husbandry: 0xc08a4a,
  workshop: 0x8a6ab5,
  storage: 0x7a8fae,
  decor: 0xd8b45a,
}

/** 建筑在地块上的填色。坏 id 退化为中性灰 */
export function categoryColor(id: unknown): number {
  if (typeof id !== 'string') return 0x808080
  const d = buildingDef(id)
  return d ? (CATEGORY_COLOR[d.category] ?? 0x808080) : 0x808080
}

export interface DrawItem {
  rect: LocalRect
  color: number
  name: string
}

/** 渲染层要的东西：一个建筑一条，按布局顺序，坏条目跳过 */
export function layoutDrawList(
  layout: HomesteadLayout | null | undefined,
  px = DEFAULT_CELL_PX,
): DrawItem[] {
  if (!layout || typeof layout !== 'object' || !Array.isArray(layout.buildings)) return []
  const out: DrawItem[] = []
  for (const p of layout.buildings) {
    const r = rectOf(p)
    const screen = rectToScreen(r, px)
    const d = buildingDef(p?.id)
    if (!screen || !d) continue
    out.push({ rect: screen, color: categoryColor(d.id), name: d.name })
  }
  return out
}

/** 落点预览：可放绿、不可放红 */
export function ghostColor(ok: boolean): number {
  return ok ? 0x6fce7a : 0xd5544c
}

export interface PanelRow { label: string; value: string }

/** 面板行。值全部先转成字符串，NaN 在入口就被 homesteadSummary 洗掉 */
export function guidePanelRows(s: HomesteadSummary): PanelRow[] {
  // 产出加成是加法（每 100‰ 多 1 个），不是倍率，所以用 ‰ 显示而不是 %
  const bonus = Math.round(s.bonusPermille - 1000)
  return [
    { label: '等级', value: `${s.level} 级` },
    { label: '繁荣', value: String(s.prosperity) },
    { label: '建筑', value: `${s.buildings} 座` },
    { label: '风水', value: `${s.fengshui >= 0 ? '+' : ''}${s.fengshui}` },
    { label: '舒适', value: `${s.comfort.label}（${s.comfort.charm}）` },
    { label: '产出加成', value: `${bonus >= 0 ? '+' : ''}${bonus}‰` },
    { label: '家园成就', value: `${s.achieves.got} / ${s.achieves.all}` },
  ]
}

export function guidePanelText(s: HomesteadSummary): string[] {
  return homesteadGuideLines(s)
}
