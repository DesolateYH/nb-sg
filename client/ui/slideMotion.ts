import { clamp01, easeOutCubic } from './motion'

/**
 * 提示 / 聊天气泡的滑入滑出：**纯数据**位移与透明度，不碰 Phaser / DOM，可在 node 单测。
 *
 * 为什么要：气泡原来是一出场就整块出现、到 5 秒整块消失，混战里像贴上去的一张贴纸。
 * 入场从下方 10px 淡入、退场向上 10px 淡出，读作「这个人说了句话」而不是「屏幕多了块字」。
 * 时长与位移都是 demo 自创，官方资料站没有这类参数。
 */

/** demo 自创：滑入/滑出时长（毫秒） */
export const SLIDE_DURATION_MS = 260
/** demo 自创：滑入/滑出位移（像素，屏幕向下为正） */
export const SLIDE_DISTANCE_PX = 10

/** 入场：从 +distance / 透明 0 收敛到 0 / 不透明 1。 */
export function slideEntrance(elapsedMs: number): { offsetY: number; alpha: number } {
  const k = easeOutCubic(clamp01(Number.isFinite(elapsedMs) ? elapsedMs / SLIDE_DURATION_MS : 0))
  return { offsetY: SLIDE_DISTANCE_PX * (1 - k), alpha: k }
}

/** 退场：剩余时间充足时在原位不透明，临近消失向上淡出。 */
export function slideExit(remainingMs: number): { offsetY: number; alpha: number } {
  const k = easeOutCubic(clamp01(Number.isFinite(remainingMs) ? remainingMs / SLIDE_DURATION_MS : 0))
  const dy = -SLIDE_DISTANCE_PX * (1 - k)
  return { offsetY: dy === 0 ? 0 : dy, alpha: k }
}

/**
 * 按气泡已存活时间与总寿命给出这一帧的位移/透明度。
 * 坏输入退化为稳定可见的原位值，让渲染层照常画，不因动效数据中断游戏。
 */
export function bubbleMotion(ageMs: number, lifeMs: number): { offsetY: number; alpha: number } {
  if (!Number.isFinite(lifeMs) || lifeMs <= 0 || !Number.isFinite(ageMs)) {
    return { offsetY: 0, alpha: 1 }
  }
  const remaining = lifeMs - ageMs
  if (ageMs < SLIDE_DURATION_MS) return slideEntrance(ageMs)
  if (remaining < SLIDE_DURATION_MS) return slideExit(remaining)
  return { offsetY: 0, alpha: 1 }
}
