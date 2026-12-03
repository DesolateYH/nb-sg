import { MAP_W, VIEW_W } from '../../shared/constants'

/**
 * 视口占全图的读数：纯函数，不碰 Phaser / DOM，可在 node 里单测。
 *
 * 为什么要：玩家看到的只是一屏，不知道这一屏占了整张 9600 见方的图多少。
 * 给出「视口宽占全图宽」的百分比，就能说明「一屏只是全图的一小块」。
 *
 * ⚠ 只按宽度（一维）算，不看面积；文案与一位小数是 demo 自创。
 */

/** 视口宽占全图宽的比例，夹在 [0, 1]；零、负数、非有限输入为 0 */
export function viewportShare(viewW: number = VIEW_W, mapW: number = MAP_W): number {
  if (!Number.isFinite(viewW) || !Number.isFinite(mapW)) return 0
  if (viewW <= 0 || mapW <= 0) return 0
  return Math.min(1, viewW / mapW)
}

/** 「视口约占全图宽的 13.3%」；坏输入返回空串，不画出 NaN% */
export function viewportShareText(viewW: number = VIEW_W, mapW: number = MAP_W): string {
  if (!Number.isFinite(viewW) || !Number.isFinite(mapW)) return ''
  if (viewW <= 0 || mapW <= 0) return ''
  return `视口约占全图宽的 ${(viewportShare(viewW, mapW) * 100).toFixed(1)}%`
}
