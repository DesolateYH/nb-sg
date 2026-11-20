import { clamp01, easeOutCubic } from './motion'

/**
 * 菜单打开时的入场过渡：**纯数据**，不碰 DOM，可在 node 单测。
 *
 * 为什么要：Tab 一按菜单整块从无到有，读不出「它从哪来」。从上方 12px 淡入，
 * 给一个很轻的方向感。关闭保持即时（键位/输入屏蔽的时序一个字不改），
 * 所以这里只算打开那一下的位移/透明度与 CSS 令牌。
 * 时长与位移都是 demo 自创，官方资料站没有这类参数。
 */

/** demo 自创：入场时长（毫秒） */
export const MENU_OPEN_MS = 200
/** demo 自创：入场起始纵向位移（像素） */
const OPEN_OFFSET_PX = 12

/** 按已耗时给出入场位移与透明度；坏输入退化为稳定可见的原位值。 */
export function menuOpenTransform(elapsedMs: number): { translateY: number; alpha: number } {
  const t = Number.isFinite(elapsedMs) && elapsedMs > 0
    ? clamp01(elapsedMs / MENU_OPEN_MS)
    : (elapsedMs === 0 ? 0 : 1)
  const k = easeOutCubic(t)
  const dy = -OPEN_OFFSET_PX * (1 - k)
  return { translateY: dy === 0 ? 0 : dy, alpha: k }
}

/** 每次打开在 open-a / open-b 之间翻转，让 CSS 的 animation-name 变化从而重放。 */
export function menuOpenToken(prev: string | null | undefined): 'open-a' | 'open-b' {
  return prev === 'open-a' ? 'open-b' : 'open-a'
}
