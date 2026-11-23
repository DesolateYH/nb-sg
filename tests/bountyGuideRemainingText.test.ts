import { describe, it, expect } from 'vitest'
import * as bg from '../shared/bountyGuide'

describe('bountyGuide.bountyRemainingText', () => {
  it('renders remaining count with the right unit for mob/item bounties', () => {
    // 竹叶青 need 5, killed 2 → 还差 3 只
    expect(bg.bountyRemainingText({ id: 'zhuyeqing', killed: 2 })).toBe('还差 3 只')
    // 采竹笋 need 8, killed 5 → 还差 3 份
    expect(bg.bountyRemainingText({ id: 'zhusun', killed: 5 })).toBe('还差 3 份')
  })

  it('renders "可交差" when done', () => {
    expect(bg.bountyRemainingText({ id: 'zhuyeqing', killed: 5 })).toBe('可交差')
    expect(bg.bountyRemainingText({ id: 'zhusun', killed: 8 })).toBe('可交差')
  })

  it('returns empty string for bad state / unknown id / bad killed', () => {
    expect(bg.bountyRemainingText(null as never)).toBe('')
    expect(bg.bountyRemainingText({ id: 'toString', killed: 1 } as never)).toBe('')
    expect(bg.bountyRemainingText({ id: 'zhuyeqing', killed: NaN } as never)).toBe('')
  })
})
