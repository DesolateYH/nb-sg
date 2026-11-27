import { describe, it, expect } from 'vitest'
import {
  INTEL, intelPrice, intelBuy, intelLine, intelTopics, intelDiscount,
} from '../shared/rumor/intelMarket'

describe('情报行情', () => {
  it('每条情报有价格与门槛', () => {
    for (const id of Object.keys(INTEL)) {
      expect(INTEL[id].price).toBeGreaterThan(0)
      expect(INTEL[id].minRep).toBeGreaterThanOrEqual(0)
      expect(INTEL[id].text.length).toBeGreaterThan(0)
    }
  })

  it('intelPrice 按 id 取，未知给 0', () => {
    const id = Object.keys(INTEL)[0]
    expect(intelPrice(id)).toBe(INTEL[id].price)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(intelPrice(bad)).toBe(0)
      expect(intelBuy(bad, 1000)).toBe(false)
      expect(intelLine(bad)).toBe('')
      expect(intelDiscount(bad, 100)).toBe(0)
    }
  })

  it('intelBuy 需钱与声望都够', () => {
    const id = Object.keys(INTEL)[0]
    const e = INTEL[id]
    expect(intelBuy(id, e.price, e.minRep)).toBe(true)
    expect(intelBuy(id, e.price - 1, e.minRep)).toBe(false)
    expect(intelBuy(id, e.price, e.minRep - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(intelBuy(id, bad, bad)).toBe(false)
    }
  })

  it('intelDiscount 是声望带来的减价', () => {
    const id = Object.keys(INTEL)[0]
    expect(intelDiscount(id, 0)).toBe(0)
    expect(intelDiscount(id, 1000)).toBeGreaterThan(0)
    expect(intelDiscount(id, NaN)).toBe(0)
  })

  it('intelTopics / intelLine 守门', () => {
    expect(intelTopics()).toContain(Object.keys(INTEL)[0])
    expect(intelLine(Object.keys(INTEL)[0]).length).toBeGreaterThan(0)
  })
})
