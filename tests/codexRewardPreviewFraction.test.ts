import { describe, it, expect } from 'vitest'
import { nextRewardText } from '../shared/codexRewardPreview'
import { CODEX_REWARDS } from '../shared/codexReward'

describe('codexRewardPreview 有限负数与小数的已点亮数', () => {
  it('有限负数按 0 处理，文案与从零开始的预告一致，不会把「还差」算成超过门槛', () => {
    expect(nextRewardText(-5)).toBe(nextRewardText(0))
    expect(nextRewardText(-0.5)).toBe(nextRewardText(0))
  })

  it('小数已点亮数向下取整，「还差」只写整数条数', () => {
    const lit = CODEX_REWARDS[0].need - 1
    expect(nextRewardText(lit + 0.5)).toBe(nextRewardText(lit))
    expect(nextRewardText(lit + 0.5)).toContain('再点亮 1 条')
  })
})
