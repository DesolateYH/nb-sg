import { MAP_W } from '../../shared/constants'

/**
 * 小地图的分辨率读数：一个像素代表多少世界步。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：小地图上一个点挪了一格，玩家不知道那是几步。写明「1 像素约 57 步」，
 * 点与点之间的距离估计就有了统一的尺子。与 minimapDistance 的换算同口径。
 *
 * ⚠ 文案是 demo 自创。
 */

/** 小地图宽 rectW（像素）下，一个像素代表的世界步数；非正或非有限宽度返回 0 */
export function unitsPerPixel(rectW: number): number {
  if (!Number.isFinite(rectW) || rectW <= 0) return 0
  return MAP_W / rectW
}

/** 「小地图 1 像素约 57 步」；坏宽度为空串 */
export function resolutionText(rectW: number): string {
  const u = unitsPerPixel(rectW)
  if (u === 0) return ''
  return `小地图 1 像素约 ${Math.round(u)} 步`
}
