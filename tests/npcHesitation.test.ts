import { describe, it, expect } from 'vitest'
import { HESITATIONS, hesitationOf, hesitationLine, hesitationLevel, isHesitant, hesitationIds } from '../shared/social/npcHesitation'

describe('NPC 犹豫', () => {
  it('每人都有犹豫记录', () => {
    for (const key of Object.keys(HESITATIONS)) {
      const v = hesitationOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('hesitationOf 返回副本，未知给 null', () => {
    const key = Object.keys(HESITATIONS)[0]
    const v = hesitationOf(key)!
    v.text = '污染'
    expect(hesitationOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(hesitationOf(bad)).toBeNull()
      expect(hesitationLine(bad)).toBe('')
      expect(hesitationLevel(bad)).toBe(0)
      expect(isHesitant(bad)).toBe(false)
    }
  })

  it('hesitationIds 与表键一致', () => {
    expect(hesitationIds()).toEqual(Object.keys(HESITATIONS))
  })

  it('hesitationLevel / isHesitant 一致', () => {
    for (const key of Object.keys(HESITATIONS)) expect(hesitationLevel(key)).toBe(hesitationOf(key)!.level)
    const hit = Object.keys(HESITATIONS).find((k) => hesitationLevel(k) >= 6)!
    expect(isHesitant(hit)).toBe(true)
    expect(isHesitant('nope')).toBe(false)
  })

  it('hesitationLine 含文字', () => {
    const key = Object.keys(HESITATIONS)[0]
    expect(hesitationLine(key)).toContain(hesitationOf(key)!.text)
  })
})
