import type Phaser from 'phaser'

/**
 * 伪 2.5D 投影。**只有渲染层与鼠标层认识这个系数**——
 * shared/ 下的模拟代码完全不知道投影存在，世界永远是方的。
 *
 *   screen.x = world.x
 *   screen.y = world.y × Y_SCALE − height
 *
 * 摄像机边界因此要设成 (0, 0, map.width, map.height × Y_SCALE)。
 */
export const Y_SCALE = 0.6

/** 世界 y → 屏幕 y。height 是实体的视觉高度，让它看起来是竖着立在地面上 */
export function screenY(worldY: number, height = 0): number {
  return worldY * Y_SCALE - height
}

/** 屏幕 y → 世界 y。鼠标拾取用 */
export function worldYOf(screenYValue: number): number {
  return screenYValue / Y_SCALE
}

/** 深度按世界 y 排序：y 大的画在上层，遮挡关系天然正确 */
export function depthOf(worldY: number): number {
  return Math.round(worldY)
}

/**
 * 世界里的圆在屏幕上是椭圆。技能范围、阴影、选中环全走这两个函数——
 * 画成正圆会与判定范围对不上，而「画的就是判定框本身」是这套特效的验收方式。
 */
export function fillWorldCircle(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
): void {
  g.fillEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE)
}

export function strokeWorldCircle(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
): void {
  g.strokeEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE)
}
