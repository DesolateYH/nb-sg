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
  if (!Number.isFinite(worldY)) return 0
  const h = Number.isFinite(height) ? height : 0
  return worldY * Y_SCALE - h
}

/** 屏幕 y → 世界 y。鼠标拾取用 */
export function worldYOf(screenYValue: number): number {
  if (!Number.isFinite(screenYValue)) return 0
  return screenYValue / Y_SCALE
}

/** 深度按世界 y 排序：y 大的画在上层，遮挡关系天然正确 */
export function depthOf(worldY: number): number {
  if (!Number.isFinite(worldY)) return 0
  return Math.round(worldY)
}

/**
 * 世界坐标在不在摄像机视野内。`margin` 给特效的外扩留余量（爆炸圈会长出去）。
 *
 * 放这个文件是因为世界→屏幕的换算全在这儿：视野判定必须用同一套换算，
 * 分开写迟早对不上。
 *
 * 用途是「屏幕外的表现一律不建对象」。地图 9600×9600、视口 1280×720，
 * 八个人散开时房间里绝大多数伤害事件都发生在屏幕外，而每一条原来都要
 * new 一个 Text（Phaser 的 Text 每次新建都要建一张 canvas 纹理并上传）、
 * 一个 Graphics、一个 tween，还播一次音效。
 *
 * 摄像机的 worldView 已经是**投影空间**的矩形，所以纵向要拿 screenY 换算过去比，
 * 不能直接拿世界 y 去比。
 */
export function inView(
  cam: Phaser.Cameras.Scene2D.Camera, x: number, y: number, margin = 0,
): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false
  const m = Number.isFinite(margin) ? margin : 0
  const v = cam.worldView
  const sy = screenY(y)
  return x >= v.x - m && x <= v.right + m
    && sy >= v.y - m && sy <= v.bottom + m
}

/**
 * 世界里的圆在屏幕上是椭圆。技能范围、阴影、选中环全走这两个函数——
 * 画成正圆会与判定范围对不上，而「画的就是判定框本身」是这套特效的验收方式。
 */
export function fillWorldCircle(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
): void {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(r) || r <= 0) return
  g.fillEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE)
}

export function strokeWorldCircle(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
): void {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(r) || r <= 0) return
  g.strokeEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE)
}
