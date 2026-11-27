/**
 * 竞技场对局预估：胜率与赢/输一场的积分变化。复用 arenaRating。
 */
import { winProbability, ratingDelta } from '../arenaRating'

export function arenaAdvice(rating: unknown, oppRating: unknown): { win: number; gain: number; loss: number } {
  const z = { win: 0, gain: 0, loss: 0 }
  if (typeof rating !== 'number' || !Number.isFinite(rating)) return z
  if (typeof oppRating !== 'number' || !Number.isFinite(oppRating)) return z
  return {
    win: winProbability(rating, oppRating),
    gain: ratingDelta(rating, oppRating, true),
    loss: ratingDelta(rating, oppRating, false),
  }
}
