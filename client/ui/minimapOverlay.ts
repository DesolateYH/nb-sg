import { MAP_H, MAP_W } from '../../shared/constants'
import type { Rect } from './hudLayout'
import { minimapAoiRingPx } from './minimapAoiRing'
import { minimapViewRect, type ViewBox } from './minimapViewBox'
import { minimapCompass } from './minimapCompass'
import { edgeHintText } from './mapScaleEdge'
import { bandGapText, bandNameText } from './mapScaleBand'
import { minimapZoneLabels, type MiniZoneTag } from './minimapZoneLabels'

/** 离任一边不超过这么多步才提示；与玩家看小地图时的注意范围同量级，demo 自创 */
const EDGE_HINT_WITHIN = 600

/**
 * 小地图叠加层的组装：把 minimapAoiRing 等纯函数的结果拼成 GameScene 直接能画的数据。
 * 纯函数，不碰 Phaser。单独成模块：GameScene 的单测会整体 mock render/minimap，
 * 挂在那边的新导出会让 mock 缺项。
 */

export interface MiniRing {
  /** 圆心（小地图局部→屏幕坐标，与 miniBlipPoint 同一套投影） */
  cx: number
  cy: number
  /** 半径（像素）；0 表示不画 */
  r: number
}

const NO_RING: MiniRing = { cx: 0, cy: 0, r: 0 }

/** 「可见范围」圈：圆心是自己在小地图上的点，半径按 AOI 换算。坏输入不画（r=0） */
export function miniAoiRing(rect: Rect, self: { x: number; y: number }): MiniRing {
  if (!rect || !Number.isFinite(rect.x) || !Number.isFinite(rect.y)) return NO_RING
  if (!Number.isFinite(self.x) || !Number.isFinite(self.y)) return NO_RING
  const r = minimapAoiRingPx(rect)
  if (r <= 0) return NO_RING
  // 与 render/minimap 的 worldToMini 同一口径：两轴都按 rect.w 缩放（小地图正方形）
  const wx = Math.min(MAP_W, Math.max(0, self.x))
  const wy = Math.min(MAP_H, Math.max(0, self.y))
  return {
    cx: rect.x + (wx / MAP_W) * rect.w,
    cy: rect.y + (wy / MAP_H) * rect.w,
    r,
  }
}

/**
 * 「当前画面」框：镜头所见的世界矩形投进小地图。框退化为零面积（镜头在图外、
 * 坏输入、没有镜头）时返回 null，调用方据此不画。
 */
export function miniViewFrame(
  rect: Rect,
  cam: { x: number; y: number; w: number; h: number } | undefined,
): ViewBox | null {
  if (!cam) return null
  const b = minimapViewRect(rect, cam.x, cam.y, cam.w, cam.h)
  if (b.w <= 0 || b.h <= 0) return null
  return b
}

/** 小地图上缘正中「北」字的位置（取 minimapCompass 的 n）；坏方框返回 null */
export function miniNorthMark(rect: Rect): { x: number; y: number } | null {
  if (!rect || !Number.isFinite(rect.x) || !Number.isFinite(rect.y)) return null
  if (!Number.isFinite(rect.w) || rect.w <= 0) return null
  return minimapCompass(rect, 0).n
}

/**
 * 四带字标的位置，**相对方框原点**（0..size）。边长固定的小地图只需算一次，
 * GameScene 在 create 时缓存，之后整体挪容器即可。坏边长返回空数组。
 */
export function miniZoneTagsFor(size: number): MiniZoneTag[] {
  return minimapZoneLabels({ x: 0, y: 0, w: size, h: size })
}

/**
 * 小地图底下一行：「位于竹林 · 离溪谷还有 120 步」。最外一带没有下一带时只剩前半句。
 * 坏坐标为空串（bandNameText 为空，即整行隐藏）。
 */
export function miniBandLine(x: number, y: number): string {
  const here = bandNameText(x, y)
  if (!here) return ''
  const gap = bandGapText(x, y)
  return gap ? `${here} · ${gap}` : here
}

/** 离最近的边不超过 EDGE_HINT_WITHIN 步时的提示文字，否则空串（不打扰） */
export function miniEdgeHint(x: number, y: number): string {
  return edgeHintText(x, y, EDGE_HINT_WITHIN)
}
