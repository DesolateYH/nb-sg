/**
 * 排行榜徽章读数：复用 rankBadge，未在榜返回「未上榜」。
 */
import { rankBadge } from '../rankGuide'

export function rankAdvice(rank: unknown): string {
  if (typeof rank !== 'number' || !Number.isSafeInteger(rank)) return '未上榜'
  return rankBadge(rank) || '未上榜'
}
