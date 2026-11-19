import { describe, it, expect } from 'vitest'
import { partySharePreview } from '../shared/party'

describe('partySharePreview 的 base 字段', () => {
  it('坏金额不原样漏进返回对象', () => {
    const p = partySharePreview(NaN, 3)
    expect(Number.isFinite(p.base)).toBe(true)
    expect(p.text).not.toContain('NaN')
    expect(partySharePreview(Infinity, 3).base).toBe(0)
    expect(partySharePreview(-5, 3).base).toBe(0)
  })

  it('正常金额仍原样呈现', () => {
    const p = partySharePreview(100, 3)
    expect(p.base).toBe(100)
    expect(p.text).toBe('3 人队：每人 43，全队共 129')
  })
})
