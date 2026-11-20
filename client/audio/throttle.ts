/**
 * 节流判定。**demo 自创**的分档：sfx.ts 里的 SfxThrottle 已经有一条
 * 60ms 的统一窗口和非有限时钟守门，这里不改它（也不破坏既有行为），
 * 只把「该不该响」的判断抽成纯函数，并给出按音分档的窗口表。
 *
 * 分档的理由：播报/庆祝音在一帧里被多个事件同时触发时会叠成一声巨响，
 * 窗口该比打击音长；菜单音要跟手，窗口反而该短。
 */
import { SFX_THROTTLE_MS, type SfxId } from './sfx'

/** 与 sfx.ts 同源，避免两处各写一个 60 迟早漂移 */
export const DEFAULT_THROTTLE_MS = SFX_THROTTLE_MS

/** 分档窗口（毫秒，demo 自创），未列出的音走默认值 */
const WINDOWS: Partial<Record<SfxId, number>> = {
  ui: 40,
  slam: 300,
  travel: 1000,
  levelup: 1500,
  zone: 2000,
}

/** 原型链键（toString / __proto__）不是音名，退化为默认窗口 */
export function throttleWindow(id: SfxId): number {
  return Object.prototype.hasOwnProperty.call(WINDOWS, id)
    ? WINDOWS[id]! : DEFAULT_THROTTLE_MS
}

export interface ThrottleDecision {
  allow: boolean
  /** 放行时是 now，拒绝时保留上一次的时间戳（undefined 表示还没记过） */
  stamp: number | undefined
}

/**
 * 与 SfxThrottle.allow 逐步等价的纯判定。
 * 非有限时钟一律拒绝且不改写时间戳 —— 一次 NaN 若入表，之后每次 now-NaN
 * 都是 NaN，`< window` 恒假，节流就永久失效了。
 */
export function throttleDecision(
  last: number | undefined, now: number, window: number,
): ThrottleDecision {
  if (!Number.isFinite(now)) return { allow: false, stamp: last }
  const w = Number.isFinite(window) ? Math.max(0, window) : 0
  if (last !== undefined && now - last < w) return { allow: false, stamp: last }
  return { allow: true, stamp: now }
}
