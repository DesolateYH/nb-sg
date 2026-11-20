import { describe, it, expect } from 'vitest'
import * as bg from '../shared/bountyGuide'

describe('bountyGuide.bountyRecommend', () => {
  it('picks the highest-score bounty whose level <= player level', () => {
    // 1 级：只有 zhuyeqing(1级) 与 zhusun(1级) 可接。竹叶青每只 24 > 竹笋 11.875
    const r = bg.bountyRecommend(1, [])
    expect(r).not.toBeNull()
    expect(r!.id).toBe('zhuyeqing')
    // 8 级：xiaohongzhu(8级, wuzhu420/exp340) 每只 (420+170)/5=118 最高
    const r8 = bg.bountyRecommend(8, [])
    expect(r8!.id).toBe('xiaohongzhu')
  })

  it('skips item bounties the player lacks materials for', () => {
    // 5 级无材料：hongdiao(5级,每只62) 应胜过 canyu(5级,每只37,但缺残玉)
    const r = bg.bountyRecommend(5, [])
    expect(r!.kind).toBe('mob')
  })

  it('returns null when level below every bounty', () => {
    expect(bg.bountyRecommend(0, [])).toBeNull()
  })
})
