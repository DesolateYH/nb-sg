/**
 * 摄像机跟随的**纯数据**数学层。
 *
 * 为什么单独成文件：测试环境是 node，Phaser 的 Camera 进不来；而「跟随是否
 * 平滑」「死锁目标时构图对不对」这些是要断言的行为。把数学抽成不依赖 Phaser
 * 的纯函数，node 里就能回归，画法本身交给代码审查与 scripts/shot.mjs。
 *
 * ⚠ demo 自创：原作是横版固定视角，没有俯视角镜头跟随；本文件所有参数都是
 * 为这个联机 demo 调的，不是官方数值。
 */

/** 跟随阻尼系数（demo 自创）：越大跟得越紧，9 约合 110ms 走完 63% */
export const CAM_FOLLOW_LAMBDA = 9

/**
 * 指数阻尼：current 朝 target 逼近，dt 秒后走完 1-exp(-lambda*dt) 的比例。
 *
 * 与"每帧减固定量"不同，指数阻尼的收敛轨迹**与帧率无关**——60fps 跑 60 帧
 * 和 30fps 跑 30 帧落在同一个位置。这是跟随平滑的核心：掉帧时镜头不会慢半拍。
 */
export function dampStep(
  current: number, target: number, lambda: number, dt: number,
): number {
  // 非有限一律退化：坏坐标不能污染镜头状态（否则一帧 NaN 之后镜头永久坏掉）。
  // 当前值坏了就当 0，目标坏了就停在原地。
  const c = Number.isFinite(current) ? current : 0
  const t = Number.isFinite(target) ? target : c
  const l = Number.isFinite(lambda) ? Math.max(0, lambda) : 0
  const d = Number.isFinite(dt) ? Math.max(0, dt) : 0
  if (l === 0 || d === 0) return c
  return c + (t - c) * (1 - Math.exp(-l * d))
}

/** 摄像机可视边界（投影空间，纵向已压过 Y_SCALE），与 rimCameraBounds 同口径 */
export interface CameraBounds { x: number; y: number; w: number; h: number }
/** 视口尺寸（投影空间像素）与缩放 */
export interface CameraView { width: number; height: number; zoom: number }

/**
 * 把镜头中心钳进边界，保证视口不露出谷壁之外。
 *
 * 为什么要自己算一遍：Phaser 的 bounded camera 会**把 scroll 钳住**，但不会
 * 回头改我们的逻辑中心 camX/camY。不在这里同步的话，走到边角时 scroll 顶死、
 * 逻辑中心却还在往界外跑，阻尼就会一直朝一个到不了的目标追（表现为贴边时
 * 镜头"黏住"再松开）。两边用同一套投影空间口径才不会互相打架。
 *
 * 视口比边界还大（超大窗口 / 极端 zoom）时没法"不露边"，只能停在边界中心。
 */
export function clampCameraCenter(
  cx: number, cy: number, bounds: CameraBounds, view: CameraView,
): { x: number; y: number } {
  const x0 = Number.isFinite(bounds.x) ? bounds.x : 0
  const y0 = Number.isFinite(bounds.y) ? bounds.y : 0
  const w = Number.isFinite(bounds.w) ? Math.max(0, bounds.w) : 0
  const h = Number.isFinite(bounds.h) ? Math.max(0, bounds.h) : 0
  const zoom = Number.isFinite(view.zoom) && view.zoom > 0 ? view.zoom : 1
  const vw = Number.isFinite(view.width) ? Math.max(0, view.width) : 0
  const vh = Number.isFinite(view.height) ? Math.max(0, view.height) : 0
  return {
    x: clampAxis(cx, x0, w, vw / (2 * zoom)),
    y: clampAxis(cy, y0, h, vh / (2 * zoom)),
  }
}

function clampAxis(v: number, lo: number, size: number, half: number): number {
  const c = Number.isFinite(v) ? v : lo + size / 2
  if (size <= half * 2) return lo + size / 2
  return Math.min(lo + size - half, Math.max(lo + half, c))
}
