import type { Rect } from './hudLayout'

/**
 * 小地图上的**北向标记与玩家朝向须**：纯数据，不碰 Phaser。
 *
 * 为什么要：小地图正投影着全图，可玩家盯着它判方向时没有「哪边是北」的锚，
 * 而世界里的朝向须只画在角色脚下、不在小地图上。给方框上缘正中一个「北」
 * 字，再给一根随 facing 转的须，读图时一眼定方向。
 *
 * demo 自创：小地图罗盘是自创 UI，官方无此元素。须长 10px 也是自创。
 */
export interface Compass {
  /** 「北」字画在哪（小地图方框上缘居中） */
  n: { x: number; y: number }
  /** 玩家朝向须：从自己位置出发的 (dx, dy)，长度固定 10 */
  ray: { dx: number; dy: number }
}

const RAY = 10

export function minimapCompass(
  rect: Rect, facing: number,
): Compass {
  // 坏方框也要给出有限坐标：退化成 (0,0) 附近的默认，不把 NaN 喂给 Graphics
  const x = Number.isFinite(rect?.x) ? rect.x : 0
  const y = Number.isFinite(rect?.y) ? rect.y : 0
  const w = Number.isFinite(rect?.w) && rect.w > 0 ? rect.w : 0
  // x + w/2 也可能溢出（有限但极大的坐标相加）—— 算完再兜一道有限性
  const cx = x + w / 2
  const n = {
    x: Number.isFinite(cx) ? cx : 0,
    y: Number.isFinite(y) ? y + 10 : 0,
  }
  if (!Number.isFinite(n.y)) n.y = 0
  if (!Number.isFinite(facing)) return { n, ray: { dx: 0, dy: 0 } }
  return { n, ray: { dx: Math.cos(facing) * RAY, dy: Math.sin(facing) * RAY } }
}
