import { screenY } from './project'

/**
 * 锁定目标出画时的屏幕边缘箭头。
 *
 * 设计出处：`docs/superpowers/specs/2026-08-21-mobile-touch-support-design.md`
 * §4.3 补偿 2，那份文档的「还没做」一节一直点名了它。竖屏下横向只看到
 * ±210 世界单位，而游侠射程 330、阴阳士 280 —— 目标**打得到却看不见**：
 * 玩家锁了它、普攻在自动走近，可屏幕上没有任何东西指向那个方向。
 * 这一层沿方向在边缘画一个小箭头并报出距离。
 *
 * 纯数据：输入相机可视矩形（投影空间，与 `camera.worldView` 同一坐标系，
 * 见 render/project.ts），输出箭头在**屏幕局部坐标**里的位置、朝向弧度与
 * 距离文本。画法交给 Phaser，这一层能在 node 里单测。
 */

export interface EdgeArrowView {
  /** 相机可视矩形，投影空间。worldView 的 x/y/width/height 直接喂进来 */
  view: { x: number; y: number; w: number; h: number }
  /** 锁定目标的世界坐标 */
  tx: number
  ty: number
  /** 自己的世界坐标，只用来报距离 */
  sx: number
  sy: number
  /** 箭头中心离视口边缘多少像素。默认 24，给箭头本身和角标留位置 */
  pad?: number
}

export interface EdgeArrow {
  /** 屏幕局部坐标（已减掉 view.x / view.y），scrollFactor 0 可直接用 */
  x: number
  y: number
  /** 从视口中心指向目标的弧度，箭头朝它旋转 */
  angle: number
  /** 目标离玩家多少世界单位，四舍五入的整数字符串 */
  distance: string
}

export function edgeArrow(a: EdgeArrowView): EdgeArrow | null {
  const v = a && a.view
  if (!v
    || !Number.isFinite(v.x) || !Number.isFinite(v.y)
    || !Number.isFinite(v.w) || v.w <= 0
    || !Number.isFinite(v.h) || v.h <= 0
    || !Number.isFinite(a.tx) || !Number.isFinite(a.ty)
    || !Number.isFinite(a.sx) || !Number.isFinite(a.sy)) return null

  // 留白不能大到把内框压没：最小值取视口半宽/半高减 1，极小视口直接放弃
  const requested = Number.isFinite(a.pad) ? Math.max(0, a.pad as number) : 24
  const pad = Math.min(requested, v.w / 2 - 1, v.h / 2 - 1)
  if (pad < 0) return null

  // 相机中心和目标投影点。世界 y 要过 screenY，和 worldView 同一套投影
  const cx = v.x + v.w / 2
  const cy = v.y + v.h / 2
  const px = a.tx
  const py = screenY(a.ty)

  // 目标在留白框内（含边界）时它本来就看得见，不画箭头
  const minX = v.x + pad
  const maxX = v.x + v.w - pad
  const minY = v.y + pad
  const maxY = v.y + v.h - pad
  if (px >= minX && px <= maxX && py >= minY && py <= maxY) return null

  const dx = px - cx
  const dy = py - cy
  // 从中心朝目标作射线，取它与留白框的交点作为箭头位置。
  // 某一轴恰好为 0 时那一轴不参与取 min（除以 0 会得到 ±Infinity，
  // min 反而选中它、把箭头钉在另一条边上）
  let scale = Infinity
  if (dx > 0) scale = Math.min(scale, (maxX - cx) / dx)
  else if (dx < 0) scale = Math.min(scale, (minX - cx) / dx)
  if (dy > 0) scale = Math.min(scale, (maxY - cy) / dy)
  else if (dy < 0) scale = Math.min(scale, (minY - cy) / dy)
  if (!Number.isFinite(scale) || scale < 0) return null

  // 坐标各自有限，但相减可能溢出（1e308 - (-1e308) = Infinity），
  // 再 hypot 得到的距离就是 Infinity，文案直接显示 "Infinity"。
  // 距离只是给玩家读的量，夹到安全整数上界即可，箭头朝向不受影响。
  const raw = Math.hypot(a.tx - a.sx, a.ty - a.sy)
  const distance = Number.isFinite(raw) ? Math.round(raw) : Number.MAX_SAFE_INTEGER
  return {
    x: cx + dx * scale - v.x,
    y: cy + dy * scale - v.y,
    angle: Math.atan2(dy, dx),
    distance: String(distance),
  }
}
