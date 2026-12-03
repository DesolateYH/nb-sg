import { describe, it, expect } from 'vitest'
import { petElementBonusPct, PET_ELEMENT_BONUS_PCT } from '../shared/petElementRelation'
import type { PetElement } from '../shared/pet'

const FIVE: PetElement[] = ['shui', 'mu', 'jin', 'huo', 'tu']

describe('petElementBonusPct 五行相克加成（整数百分比）', () => {
  it('水克火，攻击方 120%，被克方 80%', () => {
    expect(petElementBonusPct('shui', 'huo')).toBe(PET_ELEMENT_BONUS_PCT.advantage)
    expect(petElementBonusPct('huo', 'shui')).toBe(PET_ELEMENT_BONUS_PCT.disadvantage)
  })

  it('相克链成环：每个五行恰好克一个、被一个克', () => {
    const adv = FIVE.map((a) => FIVE.filter((d) => petElementBonusPct(a, d) === PET_ELEMENT_BONUS_PCT.advantage))
    expect(adv.every((list) => list.length === 1)).toBe(true)
    const beaten = FIVE.map((d) => FIVE.filter((a) => petElementBonusPct(a, d) === PET_ELEMENT_BONUS_PCT.disadvantage))
    expect(beaten.every((list) => list.length === 1)).toBe(true)
  })

  it('同属性相遇不加不减，为 100', () => {
    for (const e of FIVE) expect(petElementBonusPct(e, e)).toBe(100)
  })

  it('冰属性不参与相克，两个方向都是 100', () => {
    for (const e of FIVE) {
      expect(petElementBonusPct('bing', e)).toBe(100)
      expect(petElementBonusPct(e, 'bing')).toBe(100)
    }
  })

  it('未知属性按 100 处理，不抛错', () => {
    expect(petElementBonusPct('nope', 'huo')).toBe(100)
    expect(petElementBonusPct('shui', undefined)).toBe(100)
    expect(petElementBonusPct('toString', 'huo')).toBe(100)
  })

  it('返回值只会是 120、80 或 100', () => {
    const all = [...FIVE, 'bing', 'nope']
    for (const a of all) {
      for (const d of all) {
        expect([120, 80, 100]).toContain(petElementBonusPct(a, d))
      }
    }
  })
})
