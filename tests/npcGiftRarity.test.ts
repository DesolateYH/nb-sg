import { describe, it, expect } from 'vitest'
import { RARITIES, rarityOf, rarityLine, rarityScore, isRare, rarityItems } from '../shared/social/npcGiftRarity'

describe('赠礼稀有度', () => {
  it('稀有度表非空，分数为正整数', () => {
    expect(Object.keys(RARITIES).length).toBeGreaterThan(0)
    for (const v of Object.values(RARITIES)) {
      expect(Number.isInteger(v)).toBe(true)
      expect(v).toBeGreaterThan(0)
    }
  })

  it('rarityOf 按物品取，未知给 0', () => {
    const item = rarityItems()[0]
    expect(rarityOf(item)).toBe(RARITIES[item])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(rarityOf(bad)).toBe(0)
      expect(rarityLine(bad)).toBe('')
      expect(isRare(bad)).toBe(false)
    }
  })

  it('rarityItems 按稀有度降序', () => {
    const items = rarityItems()
    for (let i = 1; i < items.length; i++) {
      expect(RARITIES[items[i]]).toBeLessThanOrEqual(RARITIES[items[i - 1]])
    }
  })

  it('rarityScore 与 rarityOf 一致', () => {
    for (const item of rarityItems()) expect(rarityScore(item)).toBe(RARITIES[item])
  })

  it('isRare 只认高稀有度', () => {
    const rare = rarityItems()[0]
    expect(isRare(rare)).toBe(true)
    expect(isRare('nope')).toBe(false)
    expect(rarityLine(rare).length).toBeGreaterThan(0)
  })
})
