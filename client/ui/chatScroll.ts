import { clamp01, easeOutCubic } from './motion'
import { approachNumber } from './hudTween'

/**
 * 聊天输入栏展开与滚动的**纯数据**：不碰 DOM，可在 node 单测。
 *
 * 为什么要：按 Enter 打开输入框时它整块从底部冒出来，「聊天」这件事没有一个进入动作。
 * 从下方 10px 淡入滚上来，和菜单页签/气泡同一套缓动语言。另两个函数把「滚到底」
 * 这件常事写成可断言的纯计算 —— 内容没超过一屏时 scrollTop 不该是负数，
 * 新消息到来时按时间逼近目标而不是瞬跳。参数全是 demo 自创。
 */

/** demo 自创：输入栏展开时长（毫秒） */
export const CHAT_ROLL_MS = 180
/** demo 自创：滚动逼近半衰期（毫秒） */
const SCROLL_HALFLIFE_MS = 90

/** 输入栏展开：从 +10px / 透明 0 滚到 0 / 不透明 1；坏输入稳定可见。 */
export function chatRollIn(elapsedMs: number): { offsetY: number; alpha: number } {
  const t = Number.isFinite(elapsedMs) && elapsedMs > 0
    ? clamp01(elapsedMs / CHAT_ROLL_MS)
    : (elapsedMs === 0 ? 0 : 1)
  const k = easeOutCubic(t)
  const dy = 10 * (1 - k)
  return { offsetY: dy === 0 ? 0 : dy, alpha: k }
}

/** 滚到底的 scrollTop：内容高度减去视口高，向下取整到 0；坏输入给 0。 */
export function chatScrollTarget(lines: number, lineHeight: number, viewHeight: number): number {
  if (!Number.isFinite(lines) || !Number.isFinite(lineHeight) || !Number.isFinite(viewHeight)) return 0
  if (lineHeight <= 0 || viewHeight <= 0 || lines <= 0) return 0
  return Math.max(0, lines * lineHeight - viewHeight)
}

/** 按时间把 scrollTop 逼近目标，不越过目标；坏输入保持当前值。 */
export function chatScrollStep(current: number, target: number, dtMs: number): number {
  return approachNumber(current, target, dtMs, SCROLL_HALFLIFE_MS)
}
