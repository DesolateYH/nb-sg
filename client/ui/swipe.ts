/**
 * 触屏滑动（pan）手势的**纯判定**，不碰 DOM / Phaser，可在 node 单测。
 *
 * 为什么要：全屏地图在手机上要用手指拖动来看全图（9600×9600 一屏放不下），
 * 而「按住不动的抖动」和「快速划一下」要有区别 —— 前者是点选，后者才是拖动。
 * 这里按位移与耗时把两者分开，只产位移，画法 / 相机移动交给调用方。
 *
 * demo 自创：阈值（位移、时长）都不是官方参数。
 */
export interface Swipe {
  /** 终点 − 起点，屏幕像素 */
  dx: number
  dy: number
}

const MIN_DIST = 20
const MAX_MS = 800

export function swipeDelta(
  from: { x: number; y: number },
  to: { x: number; y: number },
  ms: number,
): Swipe | null {
  if (!from || !to || !Number.isFinite(from.x) || !Number.isFinite(from.y)
    || !Number.isFinite(to.x) || !Number.isFinite(to.y)
    || !Number.isFinite(ms) || ms < 0 || ms > MAX_MS) return null
  const dx = to.x - from.x
  const dy = to.y - from.y
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null
  if (Math.hypot(dx, dy) < MIN_DIST) return null
  return { dx, dy }
}
