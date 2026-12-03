import { describe, expect, it } from 'vitest'
import { contributionTitle, CONTRIBUTION_TITLE_TIERS } from '../shared/guildMemberTitle'

describe('guildMemberTitle 贡献称号', () => {
  it('按贡献分档：0 起为新丁，100 起为干将，500 起为栋梁', () => {
    expect(contributionTitle(0)).toBe('新丁')
    expect(contributionTitle(99)).toBe('新丁')
    expect(contributionTitle(100)).toBe('干将')
    expect(contributionTitle(499)).toBe('干将')
    expect(contributionTitle(500)).toBe('栋梁')
    expect(contributionTitle(1e9)).toBe('栋梁')
  })

  it('非有限或负的贡献给空串，不冒充新丁', () => {
    expect(contributionTitle(Number.NaN)).toBe('')
    expect(contributionTitle(Number.POSITIVE_INFINITY)).toBe('')
    expect(contributionTitle(-1)).toBe('')
  })

  it('档位门槛严格递增，第一档从 0 起', () => {
    expect(CONTRIBUTION_TITLE_TIERS[0].min).toBe(0)
    for (let i = 1; i < CONTRIBUTION_TITLE_TIERS.length; i++) {
      expect(CONTRIBUTION_TITLE_TIERS[i].min).toBeGreaterThan(CONTRIBUTION_TITLE_TIERS[i - 1].min)
    }
  })
})
