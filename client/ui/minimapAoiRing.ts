import { AOI_RADIUS, MAP_W } from '../../shared/constants'
import type { Rect } from './hudLayout'

/**
 * 小地图上的「可见范围圈」半径（像素）。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：服务端只把 AOI_RADIUS 以内的实体发给你，圈外的怪玩家是看不见的。
 * 小地图画一圈这个范围，玩家就知道「圈外的东西还没出现在我的画面里」。
 *
 * 口径：世界半径按小地图宽 / 全图宽换算；超过小地图框时封顶在框的内切圆上。
 * ⚠ 圈的画法与颜色不在这里定；「可见范围」的提示语是 demo 自创。
 */

/** 可见范围圈在小地图上的像素半径；坏输入返回 0 */
export function minimapAoiRingPx(rect: Rect, radius: number = AOI_RADIUS): number {
  if (!rect || !Number.isFinite(rect.w) || rect.w <= 0) return 0
  if (!Number.isFinite(rect.h) || rect.h <= 0) return 0
  if (!Number.isFinite(radius) || radius <= 0) return 0
  const px = radius * (rect.w / MAP_W)
  const cap = Math.min(rect.w, rect.h) / 2
  return Math.min(cap, px)
}

/** 圈旁的说明：「可见范围约 1500 步」 */
export function aoiRingText(): string {
  return `可见范围约 ${AOI_RADIUS} 步`
}
