import { describe, expect, it } from 'vitest'
import { bountyClaimBlockReason, bountyTakeBlockReason } from '../client/ui/bountyReason'

/** 悬赏木牌「接下 / 交差」按钮禁用原因：空串 = 可以点。 */
describe('bountyTakeBlockReason（接下）', () => {
  it('等级够且在木牌前时可以接', () => {
    expect(bountyTakeBlockReason(10, 5, true)).toBe('')
    expect(bountyTakeBlockReason(5, 5, true)).toBe('')
  })

  it('等级不够时点名需要的等级（优先于位置）', () => {
    expect(bountyTakeBlockReason(4, 5, true)).toBe('需要 5 级（你 4 级）')
    expect(bountyTakeBlockReason(4, 5, false)).toBe('需要 5 级（你 4 级）')
  })

  it('等级够但不在木牌前时提示去中心村', () => {
    expect(bountyTakeBlockReason(10, 5, false)).toBe('要走到中心村的悬赏木牌前才能接')
  })

  it('读数不对时给统一原因，不产出 NaN 文案', () => {
    const bad = '悬赏数据不对，先别接'
    expect(bountyTakeBlockReason(NaN, 5, true)).toBe(bad)
    expect(bountyTakeBlockReason(10, Infinity, true)).toBe(bad)
  })
})

describe('bountyClaimBlockReason（交差）', () => {
  it('已够数且在木牌前时可以交差', () => {
    expect(bountyClaimBlockReason(true, true)).toBe('')
  })

  it('没够数时先提示去打，不管人在哪', () => {
    expect(bountyClaimBlockReason(false, true)).toBe('还没够数，先去打够再来交差')
    expect(bountyClaimBlockReason(false, false)).toBe('还没够数，先去打够再来交差')
  })

  it('已够数但不在木牌前时提示回木牌', () => {
    expect(bountyClaimBlockReason(true, false)).toBe('要回中心村的悬赏木牌前才能交差')
  })
})
