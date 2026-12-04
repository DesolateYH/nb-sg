import type Phaser from 'phaser'
import type { MiniRing } from '../ui/minimapOverlay'

/**
 * 小地图叠加层的画法。只消费 ui/minimapOverlay 算好的数据，不做任何几何计算。
 * 调用方须在 drawMinimapBlips（它会 clear）之后调用，才不会被清掉。
 */

/** 可见范围圈：与小地图的米色边框同一色相，压暗，不盖过点 */
const RING_COLOR = 0xd8cfa8

export function drawMinimapRing(g: Phaser.GameObjects.Graphics, ring: MiniRing): void {
  if (ring.r <= 0) return
  g.lineStyle(1, RING_COLOR, 0.55)
  g.strokeCircle(ring.cx, ring.cy, ring.r)
}

/** 「当前画面」框：白色细线框，与可见范围圈的米色错开，两者同时出现时读得出哪个是哪个 */
const VIEW_COLOR = 0xffffff

export function drawMinimapView(
  g: Phaser.GameObjects.Graphics, box: { x: number; y: number; w: number; h: number } | null,
): void {
  if (!box) return
  g.lineStyle(1, VIEW_COLOR, 0.6)
  g.strokeRect(box.x, box.y, box.w, box.h)
}
