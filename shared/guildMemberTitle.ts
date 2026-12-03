/**
 * 帮会贡献称号（纯派生，成员名片用）。
 *
 * 按累计贡献分档给一个称号。非有限或负的贡献给空串，不冒充最低档。
 * 不进协议、不进存档。
 * ⚠ 门槛（100 / 500）与三档称号是 demo 自创。
 */

export interface ContributionTitleTier {
  min: number
  title: string
}

/** 门槛严格递增，第一档从 0 起。⚠ demo 自创 */
export const CONTRIBUTION_TITLE_TIERS: ContributionTitleTier[] = [
  { min: 0, title: '新丁' },
  { min: 100, title: '干将' },
  { min: 500, title: '栋梁' },
]

export function contributionTitle(contribution: number): string {
  if (!Number.isFinite(contribution) || contribution < 0) return ''
  let title = ''
  for (const t of CONTRIBUTION_TITLE_TIERS) {
    if (contribution >= t.min) title = t.title
  }
  return title
}
