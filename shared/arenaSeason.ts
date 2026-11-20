/**
 * 竞技场赛季 —— 从时间现算赛季序号、起止与积分软重置。
 *
 * 纯数据：不进协议/存档，两端按同一个纪元算同值。
 * ⚠ 赛季长度、纪元与衰减系数全部 **demo 自创**。
 */
import { ARENA_BASE_RATING } from './arenaRating'

/** 每赛季天数。demo 自创 */
export const SEASON_DAYS = 30

/** 每赛季毫秒数 */
export const SEASON_MS = SEASON_DAYS * 24 * 60 * 60 * 1000

/** 第 1 赛季起始时刻（UTC，固定常量，避免时区漂移）。demo 自创 */
export const SEASON_EPOCH_MS = Date.UTC(2026, 0, 1)

/** 跨赛季软重置系数：每隔一季保留该比例的「超出基准分部分」。demo 自创 */
export const SEASON_DECAY = 0.8

/** 时间 → 1 起的赛季序号；早于纪元算第 1 季；非有限返回 0 */
export function seasonIndexOf(ms: number): number {
  if (!Number.isFinite(ms)) return 0
  if (ms < SEASON_EPOCH_MS) return 1
  return Math.floor((ms - SEASON_EPOCH_MS) / SEASON_MS) + 1
}

/** 第 index 季的起始毫秒；非法 index 返回 null */
export function seasonStartMs(index: number): number | null {
  if (!Number.isFinite(index) || !Number.isInteger(index) || index < 1) return null
  const ms = SEASON_EPOCH_MS + (index - 1) * SEASON_MS
  return Number.isFinite(ms) ? ms : null
}

/** 第 index 季的结束毫秒（不含）；非法 index 返回 null */
export function seasonEndMs(index: number): number | null {
  const start = seasonStartMs(index)
  if (start === null) return null
  const end = start + SEASON_MS
  return Number.isFinite(end) ? end : null
}

/** 距本赛季结束还有多少毫秒；非有限返回 0 */
export function seasonRemainingMs(ms: number): number {
  if (!Number.isFinite(ms)) return 0
  const idx = seasonIndexOf(ms)
  const start = seasonStartMs(idx)
  if (start === null) return 0
  const end = start + SEASON_MS
  if (!Number.isFinite(end)) return 0
  return Math.max(0, Math.min(SEASON_MS, end - ms))
}

/**
 * 软重置：把积分朝基准分拉近，隔 seasonsAway 季衰减一次。
 * 非有限 rating 回基准分；非有限 seasonsAway 按 0（不变）；下界 0。
 */
export function seasonDecay(rating: number, seasonsAway: number): number {
  if (!Number.isFinite(rating)) return ARENA_BASE_RATING
  const n = Number.isFinite(seasonsAway) && seasonsAway > 0 ? Math.floor(seasonsAway) : 0
  // 即便不衰减也要守住下界 0（负分不能靠「0 季」这个分支漏出去）
  if (n === 0) return Math.max(0, Math.round(rating))
  const decayed = ARENA_BASE_RATING + (rating - ARENA_BASE_RATING) * Math.pow(SEASON_DECAY, n)
  if (!Number.isFinite(decayed)) return rating < ARENA_BASE_RATING ? 0 : ARENA_BASE_RATING
  return Math.max(0, Math.round(decayed))
}
