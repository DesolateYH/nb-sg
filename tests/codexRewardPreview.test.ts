import { describe, it, expect } from 'vitest'
import { nextRewardText, rewardItemText } from '../shared/codexRewardPreview'
import { CODEX_REWARDS } from '../shared/codexReward'
import { CODEX_TOTAL } from '../shared/codexIndex'
import { ITEMS } from '../shared/items'

const nameOf = (id: string) => (ITEMS as Record<string, { name: string }>)[id].name

describe('codexRewardPreview.rewardItemText', () => {
  it('writes the count and the item name', () => {
    const r = CODEX_REWARDS[0]
    expect(rewardItemText(r)).toBe(`${r.reward.count} ${nameOf(r.reward.itemId)}`)
  })
})

describe('codexRewardPreview.nextRewardText', () => {
  it('from zero points at the first tier with the remaining count', () => {
    const r = CODEX_REWARDS[0]
    expect(nextRewardText(0)).toBe(
      `再点亮 ${r.need} 条，可领「${r.name}」：${rewardItemText(r)}`,
    )
  })

  it('subtracts what is already lit from the remaining count', () => {
    const r = CODEX_REWARDS[1]
    const lit = CODEX_REWARDS[0].need + 2
    expect(nextRewardText(lit)).toBe(
      `再点亮 ${r.need - lit} 条，可领「${r.name}」：${rewardItemText(r)}`,
    )
  })

  it('reads the final tier at the full codex total', () => {
    const last = CODEX_REWARDS[CODEX_REWARDS.length - 1]
    const lit = CODEX_TOTAL - 1
    expect(nextRewardText(lit)).toBe(
      `再点亮 1 条，可领「${last.name}」：${rewardItemText(last)}`,
    )
  })

  it('is empty once every tier is reached', () => {
    expect(nextRewardText(CODEX_TOTAL)).toBe('')
  })

  it('bad counts give empty text, not NaN', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(nextRewardText(bad)).toBe('')
    }
  })
})
