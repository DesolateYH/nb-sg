import { describe, it, expect } from 'vitest'
import { REP_GIFTS, giftFor, giftLine, isEntitled, giftTiers } from '../shared/social/npcRepGift'

describe('声望礼遇', () => {
  it('礼遇档门槛递增', () => {
    expect(REP_GIFTS.length).toBeGreaterThan(0)
    for (let i = 1; i < REP_GIFTS.length; i++) {
      expect(REP_GIFTS[i].minRep).toBeGreaterThan(REP_GIFTS[i - 1].minRep)
    }
  })

  it('giftFor 按声望落档，坏值退首档', () => {
    expect(giftFor(0)).toBe(REP_GIFTS[0].item)
    expect(giftFor(100000)).toBe(REP_GIFTS[REP_GIFTS.length - 1].item)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(giftFor(bad)).toBe(REP_GIFTS[0].item)
    }
  })

  it('giftTiers 列全部档位', () => {
    expect(giftTiers()).toBe(REP_GIFTS.length)
  })

  it('isEntitled 声望够才享礼遇', () => {
    const top = REP_GIFTS[REP_GIFTS.length - 1]
    expect(isEntitled(top.minRep)).toBe(true)
    expect(isEntitled(top.minRep - 1)).toBe(false)
    expect(isEntitled(NaN)).toBe(false)
  })

  it('giftLine 含礼物', () => {
    expect(giftLine(100000)).toContain(REP_GIFTS[REP_GIFTS.length - 1].item)
  })
})
