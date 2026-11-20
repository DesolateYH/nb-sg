/**
 * 成就进度视图：把一条成就的进度换算成 0..1 比例，供进度条用。
 * 纯函数；不进协议/存档。
 */
import type { Achievement, AchieveInput } from './achievement'

/** 与 achievement.ts 的 validInput 同口径：结构性校验输入，坏值不进 progress() */
function validInput(v: unknown): v is AchieveInput {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (!Number.isFinite(o.level)) return false
  if (!o.stats || typeof o.stats !== 'object' || Array.isArray(o.stats)) return false
  for (const k of ['kills', 'elites', 'deaths', 'bounties'] as const) {
    if (!Number.isFinite((o.stats as Record<string, unknown>)[k])) return false
  }
  return true
}

/**
 * 一条成就的完成比例 got/need，夹到 0..1。
 *
 * 坏输入 / need<=0 / 非有限进度 / a.progress 不是函数一律返回 0：
 * 不抛异常，也不让 NaN 流进进度条。
 */
export function achieveRatio(a: Achievement, v: AchieveInput): number {
  if (!a || typeof a !== 'object' || typeof a.progress !== 'function') return 0
  if (!validInput(v)) return 0
  const p = a.progress(v)
  if (!Number.isFinite(p.got) || !Number.isFinite(p.need) || p.need <= 0) return 0
  const got = p.got > 0 ? p.got : 0
  return Math.max(0, Math.min(1, got / p.need))
}
