import { clamp01, easeOutCubic } from './motion'

/**
 * 菜单按钮的按下 / 悬停反馈：**纯数据**裁决与回弹曲线，不碰 DOM，可在 node 单测。
 *
 * 为什么要：菜单换页原来只有一声 'ui' 音效，点下去按钮本身没有任何「我收到了」的样子。
 * 悬停提亮、按下缩一下再弹回，是最便宜也最不会误读的微交互。只写 data-feedback
 * 属性让 CSS 上样式，绝不整段改 inline style（见 round 3 的教训）。
 * 时长与幅度都是 demo 自创，官方资料站没有这类参数。
 */

/** demo 自创：按下回弹时长（毫秒），CSS 的 transform 过渡用同一个数 */
export const PRESS_FEEDBACK_MS = 120
/** demo 自创：按下瞬间缩到 0.94，再弹回 1 */
const PRESS_SCALE_MIN = 0.94

export type FeedbackState = 'idle' | 'hover' | 'press'

/** 按下优先于悬停：手指按住时既 hover 又 press，必须读作 press。 */
export function feedbackState(isHover: boolean, isPress: boolean): FeedbackState {
  if (isPress) return 'press'
  return isHover ? 'hover' : 'idle'
}

/** 按下后的回弹缩放：从 0.94 走缓出曲线回到 1；坏输入保持 1。 */
export function pressScale(elapsedMs: number, durationMs = PRESS_FEEDBACK_MS): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0 || !Number.isFinite(durationMs) || durationMs <= 0) return 1
  const k = easeOutCubic(clamp01(elapsedMs / durationMs))
  return PRESS_SCALE_MIN + (1 - PRESS_SCALE_MIN) * k
}
