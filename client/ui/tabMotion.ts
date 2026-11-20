import { clamp01, easeOutCubic } from './motion'

/**
 * 菜单页签切换的**纯数据**：方向、时长、入场位移、CSS 动画令牌。
 *
 * 为什么要抽出来：菜单 body 每 10Hz 整页重绘一次（见 Menu.update / GameScene 的
 * MENU_INTERVAL_MS），入场动画只能由「换页那一次」触发，不能跟着重绘重放。
 * 这里算出的 a/b 令牌写到 body 的 `data-tab-motion` 上，换页才翻一次，
 * CSS 依令牌名切换两个**名字不同但内容相同**的 animation，从而每次都重放。
 *
 * 所有时长 / 位移都是 demo 自创，官方资料站没有动效参数。
 */

/** demo 自创：一次换页的入场时长（毫秒） */
export const TAB_DURATION_MS = 180
/** demo 自创：入场起始横向位移（像素） */
export const TAB_SLIDE_PX = 24

export type TabDirection = -1 | 0 | 1

/** 按页签在顺序表中的位置算方向；未知页签 / 空表一律 0（不触发动画）。 */
export function tabDirection(from: string, to: string, order: readonly string[]): TabDirection {
  if (!Array.isArray(order) || typeof from !== 'string' || typeof to !== 'string') return 0
  const a = order.indexOf(from)
  const b = order.indexOf(to)
  if (a < 0 || b < 0) return 0
  if (b < a) return -1
  if (b > a) return 1
  return 0
}

/** 换页的方向与时长。时长非正 / 非有限退回默认值。 */
export function tabTransition(
  from: string,
  to: string,
  order: readonly string[],
  durationMs = TAB_DURATION_MS,
): { direction: TabDirection; durationMs: number } {
  const d = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : TAB_DURATION_MS
  return { direction: tabDirection(from, to, order), durationMs: d }
}

/**
 * 入场横向位移：progress=0 时在 ±distancePx，progress=1 时收敛到 0，走缓出曲线。
 * direction=0 恒为 0；非有限 distancePx 退化为 0，不让坏读数进 CSS 变换。
 */
export function tabSlideX(
  direction: TabDirection,
  progress: number,
  distancePx = TAB_SLIDE_PX,
): number {
  if (!Number.isFinite(distancePx)) return 0
  const x = direction * distancePx * (1 - easeOutCubic(clamp01(progress)))
  // −1 × 正距离 × 0 会得到 −0；CSS transform 里不该出现负零，规整成 0
  return x === 0 ? 0 : x
}

export type TabMotionToken = 'none' | 'in-left-a' | 'in-left-b' | 'in-right-a' | 'in-right-b'

/**
 * 给 body 的 `data-tab-motion` 令牌。同向连续换页在 a/b 之间翻转，
 * 让 CSS 的 animation-name 真的变化，动画才会从头重放；换方向则从新方向 a 版开始。
 */
export function tabMotionToken(prev: string | null | undefined, direction: TabDirection): TabMotionToken {
  if (direction === 0) return 'none'
  const base = direction > 0 ? 'in-right' : 'in-left'
  const flip = prev === `${base}-a` ? 'b' : 'a'
  return `${base}-${flip}` as TabMotionToken
}
