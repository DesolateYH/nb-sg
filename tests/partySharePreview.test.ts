import { describe, it, expect } from 'vitest'
import { partySharePreview } from '../shared/party'
import { partyShare } from '../shared/party'

describe('partySharePreview', () => {
  it('给出每人所得与全队总量，且每人所得与真实分账函数一致', () => {
    const p = partySharePreview(100, 2)
    expect(p).toMatchObject({ base: 100, members: 2, each: 65, total: 130 })
    expect(p.each).toBe(partyShare(100, 2))
    expect(p.text).toContain('每人 65')
  })

  it('单人原样返回；四人队按整数分账，总量含取整后的零头', () => {
    expect(partySharePreview(100, 1)).toMatchObject({ each: 100, total: 100 })
    const four = partySharePreview(100, 4)
    expect(four.each).toBe(33)
    expect(four.total).toBe(132)
  })

  it('坏人数按单人算，坏经验每人 0，不抛错', () => {
    expect(partySharePreview(100, 0)).toMatchObject({ members: 1, each: 100 })
    expect(partySharePreview(100, NaN)).toMatchObject({ members: 1 })
    expect(partySharePreview(NaN, 2)).toMatchObject({ each: 0, total: 0 })
  })
})
