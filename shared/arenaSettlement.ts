/**
 * 竞技场胜负结算 —— 把一场结果折成积分变化、新积分与连胜。
 *
 * 纯数据：复用 arenaRating 的评分，叠一层 **demo 自创** 的连胜奖励。
 * 不进协议/存档（写回战绩要新协议，见 DEFERRED.md）。
 */
import { ARENA_BASE_RATING, ratingDelta } from './arenaRating'

/** 每多一场连胜额外加的分。demo 自创 */
export const STREAK_BONUS_STEP = 2

/** 连胜奖励上限。demo 自创 */
export const STREAK_BONUS_CAP = 10

/**
 * 基于「开打前的连胜数」给奖励：floor(连胜)×步长，封顶 CAP。
 * 非有限/负数按 0；小数截到整数。
 */
export function streakBonus(streakBefore: number): number {
  if (!Number.isFinite(streakBefore) || streakBefore <= 0) return 0
  return Math.min(STREAK_BONUS_CAP, Math.floor(streakBefore) * STREAK_BONUS_STEP)
}

/** 连胜数净化：非有限/负数归 0，小数截到整数 */
function cleanStreak(v: number): number {
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0
}

export interface SettlementInput {
  rating: number
  oppRating: number
  won: boolean
  /** 开打前的连胜数 */
  streak: number
}

export interface SettlementResult {
  ratingBefore: number
  ratingAfter: number
  /** 本场净变化 = 基础分差 + 连胜奖励（赢场奖励会超过单场 K，这是有意的） */
  delta: number
  streakAfter: number
  bonus: number
}

/** 结算一场：坏 rating 重启到基准分，结果下界 0 */
export function settleMatch(input: SettlementInput): SettlementResult {
  const before = Number.isFinite(input.rating) ? Math.round(input.rating) : ARENA_BASE_RATING
  const base = ratingDelta(before, input.oppRating, input.won)
  const bonus = input.won ? streakBonus(input.streak) : 0
  const delta = base + bonus
  return {
    ratingBefore: before,
    ratingAfter: Math.max(0, before + delta),
    delta,
    streakAfter: input.won ? cleanStreak(input.streak) + 1 : 0,
    bonus,
  }
}
