import { MAP_W } from '../../shared/constants'
import type { Rect } from './hudLayout'

/**
 * 小地图比例尺的**纯数据**：给定一段世界距离，算出它在小地图上占多少像素、
 * 条画在哪、写什么字。不碰 Phaser，可在 node 单测。
 *
 * 为什么要：小地图是正投影固定边长（168px），可玩家不知道「这一格代表多远」，
 * 估不出「怪离我几步」。一段带步数的比例尺条把图上距离和世界距离连起来。
 *
 * ⚠ 文案「步」与换算都是 demo 自创（官方没有小地图比例尺）。
 */
export interface ScaleBar {
  /** 条左端 x（贴小地图左边） */
  x: number
  /** 条 y（小地图下缘之外） */
  y: number
  /** 条的长度（屏幕像素） */
  px: number
  /** 条上的文字，如 "1000 步"；坏距离为 '' */
  label: string
}

export function minimapScaleBar(rect: Rect, worldUnits: number): ScaleBar {
  if (!rect || !Number.isFinite(rect.x) || !Number.isFinite(rect.y)
    || !Number.isFinite(rect.w) || rect.w <= 0
    || !Number.isFinite(rect.h) || rect.h <= 0
    || !Number.isFinite(worldUnits) || worldUnits <= 0) {
    return { x: 0, y: 0, px: 0, label: '' }
  }
  const px = (worldUnits / MAP_W) * rect.w
  const y = rect.y + rect.h + 8
  // px / y 仍可能溢出（极大有限值相加），算完再兜一道有限性
  if (!Number.isFinite(px) || !Number.isFinite(y)) return { x: 0, y: 0, px: 0, label: '' }
  return {
    x: rect.x,
    y,
    px,
    label: `${Math.round(worldUnits)} 步`,
  }
}
