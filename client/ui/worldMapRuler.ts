import { rulerBar } from './mapScaleRuler'
import type { MapLayout } from './worldMap'

/**
 * 全屏地图左下角的比例尺：纯数据，不碰 Phaser / DOM。
 *
 * 为什么要：全屏地图把 9600 步的图缩进一个方框，玩家看不出「一格有多远」。
 * 画一段整步长的比例尺，图上的距离就能直接读成步数。
 *
 * 口径：长度预算取地图边长的五分之一，步长由 mapScaleRuler 的 rulerBar 按预算选。
 * 比例尺画在地图左下角内侧（会盖住那一角的底色，不挡标记的判读靠它只占一条细线）。
 * ⚠ 预算与内缩量是 demo 自创。
 */

/** 比例尺长度不超过地图边长的这个比例 */
const BUDGET = 0.2
/** 比例尺离地图左、下两缘的内缩（像素） */
const INSET = 10

export interface WorldRuler {
  /** 线段左端 */
  x: number
  /** 线段所在的 y（地图下缘之上） */
  y: number
  /** 线段长（像素） */
  px: number
  /** 「1000 步」，画在线段正上方居中 */
  label: string
}

/** 地图布局的比例尺；地图尺寸或位置非有限、非正时返回 null */
export function worldRulerLayout(l: MapLayout): WorldRuler | null {
  if (!Number.isFinite(l.size) || l.size <= 0) return null
  if (!Number.isFinite(l.x) || !Number.isFinite(l.y)) return null
  const bar = rulerBar(l.size, l.size * BUDGET)
  if (bar.step === 0) return null
  const x = l.x + INSET
  const y = l.y + l.size - INSET
  return { x, y, px: bar.px, label: bar.label }
}
