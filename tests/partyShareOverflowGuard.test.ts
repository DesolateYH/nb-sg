import { describe, it, expect } from 'vitest'
import { partyShare, partySharePreview } from '../shared/party'

describe('组队分账的溢出守门', () => {
  it('乘算溢出成 Infinity 时不把非有限经验放出去', () => {
    expect(partyShare(Number.MAX_VALUE, 2)).toBe(0)
    expect(Number.isFinite(partyShare(Number.MAX_VALUE, 4))).toBe(true)
  })

  it('预览与结算在溢出输入上仍给同一个数', () => {
    const p = partySharePreview(Number.MAX_VALUE, 2)
    expect(p.each).toBe(partyShare(Number.MAX_VALUE, 2))
    expect(Number.isFinite(p.total)).toBe(true)
  })

  it('合法经验逐位不变（含单人不乘倍率）', () => {
    expect(partyShare(100, 1)).toBe(100)
    expect(partyShare(100, 2)).toBe(65)
    expect(partyShare(100, 4)).toBe(33)
  })
})
