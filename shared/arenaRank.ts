/**
 * 竞技场段位 —— 把积分读成「青铜…王者」的段位与小段。
 *
 * 纯数据派生，不进协议/存档：积分是唯一输入，两端各算各的。
 * ⚠ 门槛与小段数量全部 **demo 自创**：《QQ三国》没有竞技场段位，
 * 这里只借 MOBA 排位的常见形状，数字是设计出来的。
 */

export interface ArenaTier {
  id: string
  name: string
  /** 进入该段位的最低积分 */
  min: number
  /** 段内小段数；王者为 1（不再细分） */
  divisions: number
}

/** 由低到高。demo 自创门槛 */
export const ARENA_TIERS: readonly ArenaTier[] = [
  { id: 'bronze', name: '青铜', min: 0, divisions: 4 },
  { id: 'silver', name: '白银', min: 1000, divisions: 4 },
  { id: 'gold', name: '黄金', min: 1200, divisions: 4 },
  { id: 'platinum', name: '铂金', min: 1400, divisions: 4 },
  { id: 'diamond', name: '钻石', min: 1600, divisions: 4 },
  { id: 'king', name: '王者', min: 1800, divisions: 1 },
]

/** 最高段位每小段假想的积分跨度（用于进度条；demo 自创） */
const TOP_TIER_SPAN = 400

const ROMAN = ['', 'I', 'II', 'III', 'IV'] as const

/** 积分落在第几段（0 起）。负数算青铜；非有限返回 -1 */
export function tierIndex(rating: number): number {
  if (!Number.isFinite(rating)) return -1
  let idx = 0
  for (let i = 1; i < ARENA_TIERS.length; i++) {
    if (rating >= ARENA_TIERS[i].min) idx = i
  }
  return idx
}

/** 积分对应的段位定义；非有限返回 null */
export function tierOf(rating: number): ArenaTier | null {
  const idx = tierIndex(rating)
  return idx < 0 ? null : ARENA_TIERS[idx]
}

/** 段内小段（1 起）。王者恒为 1；非有限返回 0 */
export function divisionOf(rating: number): number {
  const idx = tierIndex(rating)
  if (idx < 0) return 0
  const tier = ARENA_TIERS[idx]
  if (tier.divisions <= 1) return 1
  const next = idx + 1 < ARENA_TIERS.length ? ARENA_TIERS[idx + 1].min : tier.min + TOP_TIER_SPAN
  const span = Math.max(1, (next - tier.min) / tier.divisions)
  const raw = Math.floor((rating - tier.min) / span) + 1
  return Math.max(1, Math.min(tier.divisions, raw))
}

export interface ArenaRank {
  tierId: string
  tierName: string
  /** 1 起的小段；王者为 1 */
  division: number
  tierIndex: number
}

/** 积分 → 完整段位信息；非有限返回 null */
export function rankOf(rating: number): ArenaRank | null {
  const idx = tierIndex(rating)
  if (idx < 0) return null
  const tier = ARENA_TIERS[idx]
  return {
    tierId: tier.id,
    tierName: tier.name,
    division: divisionOf(rating),
    tierIndex: idx,
  }
}

/** 可读段位标签：「白银 IV」；王者只写「王者」；非有限返回空串 */
export function rankLabel(rating: number): string {
  const r = rankOf(rating)
  if (!r) return ''
  const tier = ARENA_TIERS[r.tierIndex]
  return tier.divisions <= 1 ? tier.name : `${tier.name} ${ROMAN[r.division] ?? ''}`
}
