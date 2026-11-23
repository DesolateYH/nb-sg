/**
 * 竞技场积分 —— Elo 风格评分。
 *
 * 这是一套**纯数据**的派生规则：不进协议、不进存档，两端各算各的（和
 * 「属性从 level 现算」「天色从 tick 现算」是同一套论证）。真正把积分写进
 * 存档 / 房间需要新协议，见 DEFERRED.md。
 *
 * ⚠ 所有数值都是 **demo 自创**：《QQ三国》官方没有竞技场，也就没有可考据的
 * K 值、基准分或分差尺度。这里只借用 Elo 的数学形状，数字本身是设计的。
 */

/** 新号入场基准分。demo 自创 */
export const ARENA_BASE_RATING = 1000

/** 单场涨跌的尺度（K 因子）。demo 自创 */
export const ARENA_K = 32

/** Elo 期望里的分差缩放分母。demo 自创 */
export const ARENA_RATING_SCALE = 400

/**
 * 期望胜率：rating 对 oppRating 的 Elo 期望，落在 [0,1]。
 *
 * 非有限输入退化成 0.5（「对手未知」时的中性猜测），绝不返回 NaN ——
 * NaN 会让下面的积分变化 NaN，进而污染结算。极端有限分差靠 Math.pow 的
 * 0/Infinity 自然收敛到 0 或 1，仍是有限值。
 */
export function winProbability(rating: number, oppRating: number): number {
  if (!Number.isFinite(rating) || !Number.isFinite(oppRating)) return 0.5
  return 1 / (1 + Math.pow(10, (oppRating - rating) / ARENA_RATING_SCALE))
}

/**
 * 单场积分变化（整数，保证可显示、可结算）。
 * 赢记 1、输记 0，减去期望分，再乘 K。绝对值不会超过 K。
 */
export function ratingDelta(rating: number, oppRating: number, won: boolean): number {
  return Math.round(ARENA_K * ((won ? 1 : 0) - winProbability(rating, oppRating)))
}

/**
 * 结算后的新积分。坏 rating 重启到基准分；结果下界 0（不会变负）。
 */
export function applyRating(rating: number, oppRating: number, won: boolean): number {
  if (!Number.isFinite(rating)) return ARENA_BASE_RATING
  return Math.max(0, Math.round(rating) + ratingDelta(rating, oppRating, won))
}
