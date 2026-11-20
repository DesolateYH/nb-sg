import { describe, it, expect } from 'vitest'
import * as bg from '../shared/bountyGuide'
import { BOUNTIES } from '../shared/bounty'

describe('bountyGuide.bountyScore', () => {
  it('scores a bounty by (wuzhu + exp*weight)/need, so per-kill payoff is comparable', () => {
    // 竹叶青：need 5, wuzhu 90, exp 60 → (90 + 60*0.5)/5 = 24
    expect(bg.bountyScore(BOUNTIES.zhuyeqing)).toBeCloseTo(24, 5)
    // 小猕猴：need 5, wuzhu 160, exp 120 → (160 + 60)/5 = 44
    expect(bg.bountyScore(BOUNTIES.xiaomihou)).toBeCloseTo(44, 5)
    // 采集竹笋：need 8, wuzhu 70, exp 50 → (70 + 25)/8 = 11.875
    expect(bg.bountyScore(BOUNTIES.zhusun)).toBeCloseTo(11.875, 5)
  })

  it('returns 0 for null / malformed defs (missing numbers, negative need)', () => {
    expect(bg.bountyScore(null as never)).toBe(0)
    expect(bg.bountyScore({} as never)).toBe(0)
    expect(bg.bountyScore({ ...BOUNTIES.zhuyeqing, need: 0 } as never)).toBe(0)
    expect(bg.bountyScore({ ...BOUNTIES.zhuyeqing, wuzhu: NaN } as never)).toBe(0)
    expect(bg.bountyScore({ ...BOUNTIES.zhuyeqing, exp: Infinity } as never)).toBe(0)
  })
})
