/**
 * 悬赏视图：把 BOUNTIES 按性价比排成列表，供木牌页展示。
 * 纯函数；不进协议/存档。评分复用 bountyGuide.bountyScore。
 */
import { BOUNTIES, type BountyId } from './bounty'
import { bountyScore } from './bountyGuide'

/**
 * 全部悬赏按单位收益分（bountyScore）从高到低排：返回 [{id, score}]。
 *
 * 供木牌页把「最划算」的排前面。返回新数组，不就地改 BOUNTIES 表。
 * 同分保持 BOUNTIES 的书写顺序（Array.sort 稳定）。
 */
export function bountyRewardRank(): { id: BountyId; score: number }[] {
  const rows = (Object.keys(BOUNTIES) as BountyId[]).map((id) => ({
    id, score: bountyScore(BOUNTIES[id]),
  }))
  rows.sort((a, b) => b.score - a.score)
  return rows
}
