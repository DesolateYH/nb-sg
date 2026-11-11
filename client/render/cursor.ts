import type Phaser from 'phaser'
import { screenY, Y_SCALE } from './project'

/**
 * 选中环 / 点击标记 / 瞄准指示器。
 *
 * 这三样是战斗时**一直看着**的东西，而上一版全是 `strokeEllipse(2px)`：
 * 选中的怪套一个红圈、点过的地方留一个蓝圈、瞄准时一个橙圈。三个素圈只有
 * 颜色不同，而它们表达的是三件完全不同的事（这是我的目标 / 我要走去那儿 /
 * 这一招会打到这儿）。
 *
 * 分开的办法不是再换颜色，是给它们**各自的运动**：
 *   - 选中环：一圈虚线，缓慢自转 + 呼吸。自转是「锁定中」最省的表达
 *   - 点击标记：一个从大缩到小的收拢圈 + 中心一个下箭头，读作「去这儿」
 *   - 瞄准圈：虚线 + 一层极淡的填充，让「范围」有面积而不只是边界
 *
 * 虚线段的几何抽成了 dashSegments()，纯函数、可单测。
 */

/**
 * 把一圈均分成 count 段虚线，返回每段的 [起角, 止角]（弧度）。
 *
 * gap 是**空隙占每段间距的比例**（0..1）。phase 整体旋转，动画靠它。
 *
 * 为什么要抽出来：三处都要画虚线圈，而「均分、留隙、可旋转」这件事写错了
 * 很难从截图上看出来（最常见的是首尾那一段和别的不等长，转起来才会发现有一处
 * 在抽动）。做成纯函数就能直接断言等长。
 */
export function dashSegments(
  count: number, gap: number, phase = 0,
): [number, number][] {
  // 非有限段数如 Infinity 会让 Array.from 抛 RangeError（整帧崩），NaN 则
  // Math.max 透传成 0 段。两者都按 1 段处理。
  const n = Number.isFinite(count) ? Math.max(1, Math.round(count)) : 1
  // NaN gap/phase 会把角度变成 NaN 再喂进 Graphics —— 不抛错，只静默画垃圾。
  // gap 取 0（实线一圈）、phase 取 0（位置固定），都是「继续画但不动」的退化。
  const g = Number.isFinite(gap) ? Math.min(0.95, Math.max(0, gap)) : 0
  const ph = Number.isFinite(phase) ? phase : 0
  const step = (Math.PI * 2) / n
  const on = step * (1 - g)
  return Array.from({ length: n }, (_, i) => {
    const a = ph + i * step
    return [a, a + on] as [number, number]
  })
}

/** 画一段世界坐标下的椭圆弧。世界里的圆在屏幕上是椭圆，所以纵向压 Y_SCALE */
function arc(
  g: Phaser.GameObjects.Graphics,
  x: number, sy: number, r: number, a0: number, a1: number, steps = 6,
): void {
  g.beginPath()
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps
    const px = x + Math.cos(a) * r
    const py = sy + Math.sin(a) * r * Y_SCALE
    if (i === 0) g.moveTo(px, py)
    else g.lineTo(px, py)
  }
  g.strokePath()
}

/** 一圈虚线。r 是世界半径，(x, y) 是世界坐标 */
export function dashedWorldRing(
  g: Phaser.GameObjects.Graphics,
  x: number, y: number, r: number,
  color: number, alpha: number, width: number,
  count: number, gap: number, phase: number,
): void {
  const sy = screenY(y)
  g.lineStyle(width, color, alpha)
  for (const [a0, a1] of dashSegments(count, gap, phase)) arc(g, x, sy, r, a0, a1)
}

/**
 * 选中环。t 是秒。
 *
 * 两圈反向自转的虚线 + 四个方向的小刻。反向是关键：同向的两圈读作一个粗虚线圈，
 * 反向才读作「在锁定」。
 */
export function drawSelectRing(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, t: number,
): void {
  const RED = 0xff6b5c
  // 呼吸：半径与浓度一起微动。只动浓度的话像在闪，只动半径像在弹
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.4)
  const rr = r * (1 + pulse * 0.045)
  dashedWorldRing(g, x, y, rr, RED, 0.55 + pulse * 0.35, 2, 10, 0.45, t * 0.7)
  dashedWorldRing(g, x, y, rr * 0.86, RED, 0.3 + pulse * 0.2, 1.5, 7, 0.55, -t * 1.1)
  // 四个方向的小刻：把「这是一个瞄准框」说清楚
  const sy = screenY(y)
  g.lineStyle(2, RED, 0.75)
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 2) * i + t * 0.7
    const c = Math.cos(a)
    const s = Math.sin(a)
    g.lineBetween(
      x + c * rr * 1.04, sy + s * rr * 1.04 * Y_SCALE,
      x + c * rr * 1.22, sy + s * rr * 1.22 * Y_SCALE,
    )
  }
}

/**
 * 点击落点标记的进度 0..1（0 刚点下，1 到期）。
 *
 * 单独抽出来是因为「圈往里收」这个方向很容易写反。往里收才读作
 * 「目标就是这一点」；往外扩读作「这里发生了什么」，那是爆炸的语言。
 */
export function markerProgress(elapsedMs: number, lifeMs: number): number {
  if (!(lifeMs > 0)) return 1
  // 非有限 elapsed（时钟坏读数）算到期 —— NaN 会让进度是 NaN，标记不收拢
  // 也不消失，永远钉在屏幕上。
  if (!Number.isFinite(elapsedMs)) return 1
  return Math.min(1, Math.max(0, elapsedMs / lifeMs))
}

/** 点击落点标记。k 是 markerProgress 的结果 */
export function drawClickMarker(
  g: Phaser.GameObjects.Graphics, x: number, y: number, k: number,
): void {
  const BLUE = 0x9ad8ff
  const sy = screenY(y)
  const a = 1 - k
  // 收拢圈：从 2.4 倍收到 0.9 倍
  const r = 13 * (2.4 - 1.5 * k)
  dashedWorldRing(g, x, y, r, BLUE, a * 0.85, 2, 8, 0.4, k * 2.2)
  // 中心一个下箭头，读作「到这儿来」
  g.fillStyle(BLUE, a * 0.9)
  const lift = 16 * (1 - k)
  g.fillTriangle(
    x, sy - lift,
    x - 5, sy - lift - 9,
    x + 5, sy - lift - 9,
  )
  // 落点本身一个小点，圈收完之后还留着一瞬
  g.fillStyle(BLUE, a)
  g.fillEllipse(x, sy, 5, 5 * Y_SCALE, 8)
}

/**
 * 瞄准范围圈：虚线边 + 一层极淡的填充。
 *
 * 填充是必要的：只有一条边的话，两个同心圈（射程圈 + 落点圈）叠在一起时
 * 分不出哪个是哪个。有面积的那个是落点，边框的那个是射程。
 */
export function drawAimDisc(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
  color: number, t: number, filled: boolean,
): void {
  if (filled) {
    g.fillStyle(color, 0.1)
    g.fillEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE, 24)
  }
  dashedWorldRing(g, x, y, r, color, filled ? 0.8 : 0.45, 2, 16, 0.4, t * 0.5)
}
