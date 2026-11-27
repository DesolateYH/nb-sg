import { describe, it, expect } from 'vitest'
import { bountyProfit, bountyProfitText } from '../shared/companion/bountyProfit'
import { BOUNTIES } from '../shared/bounty'

describe('bountyProfit', () => {
  it('reward per required unit', () => {
    const def = BOUNTIES.zhuyeqing
    const p = bountyProfit(def)
    expect(p).toBeCloseTo((def.wuzhu + def.exp / 10) / def.need, 6)
  })
  it('bad def gives zero', () => {
    expect(bountyProfit(null)).toBe(0)
    expect(bountyProfit({ need: NaN, wuzhu: 10, exp: 10 })).toBe(0)
  })
  it('text', () => { expect(bountyProfitText(BOUNTIES.zhuyeqing)).toContain('每') })
})
