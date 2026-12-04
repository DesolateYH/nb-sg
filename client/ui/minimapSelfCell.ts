import { cellInnerText } from './mapScaleCellInner'
import { gridRef } from './mapScaleGrid'

/**
 * 小地图底下常驻的「你在哪一格」读数，如「B4 格 · 格内东北角」。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：小地图只画点，不说自己在哪一格；玩家报点要靠格号。
 * 这行与 minimapLegendText 同样常驻，GameScene 每帧拿玩家坐标算一次。
 *
 * 口径：格号与格内方位都由 mapScaleGrid / mapScaleCellInner 现算；非有限坐标为空串，
 * 调用方据此隐藏读数。
 */
export function selfCellText(x: number, y: number): string {
  const ref = gridRef(x, y)
  if (!ref) return ''
  return `${ref} 格 · ${cellInnerText(x, y)}`
}
