import { MAP_H, MAP_W } from '../../shared/constants'

/**
 * 全图九宫方位：把 9600 见方的图等分成 3×3 宫，给坐标一个「西北」「中部」这类方位词。
 * 纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：世界地图只画点，玩家看到「一个红点」读不出它在全图的哪一块。
 * 九宫词比格号（B4）好读，适合写进一句话的提示里。
 *
 * ⚠ 三等分与方位词是 demo 自创；「中部」是本文件的叫法。
 */

const NAMES: readonly (readonly string[])[] = [
  ['西北', '北', '东北'],
  ['西', '中部', '东'],
  ['西南', '南', '东南'],
]

function clampIdx(v: number): number {
  return Math.min(2, Math.max(0, v))
}

/** 坐标所在的九宫方位词；非有限坐标返回空串 */
export function ninePart(x: number, y: number): string {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return ''
  const col = clampIdx(Math.floor(x / (MAP_W / 3)))
  const row = clampIdx(Math.floor(y / (MAP_H / 3)))
  return NAMES[row][col]
}

/** 「位于全图西北部」；坏坐标返回空串 */
export function ninePartText(x: number, y: number): string {
  const name = ninePart(x, y)
  if (!name) return ''
  return name === '中部' ? '位于全图中部' : `位于全图${name}部`
}
