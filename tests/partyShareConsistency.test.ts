import { describe, it, expect } from 'vitest'
import { partyShare, partySharePreview } from '../shared/party'

describe('分账与预览的一致性', () => {
  it('小数人数按向下取整处理，预览与实际分账不再分叉', () => {
    const preview = partySharePreview(100, 2.5)
    expect(partyShare(100, 2.5)).toBe(preview.each)
    expect(partyShare(100, 2.5)).toBe(65)
  })

  it('单人分账也保证整数，不返回带小数的经验', () => {
    expect(Number.isInteger(partyShare(37.5, 1))).toBe(true)
    expect(partyShare(37.5, 1)).toBe(38)
  })

  it('正常整数人数逐位不变', () => {
    expect(partyShare(100, 1)).toBe(100)
    expect(partyShare(100, 2)).toBe(65)
    expect(partyShare(100, 4)).toBe(33)
    expect(partyShare(0, 2)).toBe(0)
    expect(partyShare(100, 0)).toBe(0)
  })
})
