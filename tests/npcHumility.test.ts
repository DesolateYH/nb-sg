import { describe, it, expect } from 'vitest'
import { HUMILITIES, humilityOf, humilityLine, humilityLevel, isHumble, humilityIds } from '../shared/social/npcHumility'

describe('NPC 谦逊', () => {
  it('每人都有谦逊记录', () => {
    for (const key of Object.keys(HUMILITIES)) {
      const v = humilityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('humilityOf 返回副本，未知给 null', () => {
    const key = Object.keys(HUMILITIES)[0]
    const v = humilityOf(key)!
    v.text = '污染'
    expect(humilityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(humilityOf(bad)).toBeNull()
      expect(humilityLine(bad)).toBe('')
      expect(humilityLevel(bad)).toBe(0)
      expect(isHumble(bad)).toBe(false)
    }
  })

  it('humilityIds 与表键一致', () => {
    expect(humilityIds()).toEqual(Object.keys(HUMILITIES))
  })

  it('humilityLevel / isHumble 一致', () => {
    for (const key of Object.keys(HUMILITIES)) expect(humilityLevel(key)).toBe(humilityOf(key)!.level)
    const hit = Object.keys(HUMILITIES).find((k) => humilityLevel(k) >= 6)!
    expect(isHumble(hit)).toBe(true)
    expect(isHumble('nope')).toBe(false)
  })

  it('humilityLine 含文字', () => {
    const key = Object.keys(HUMILITIES)[0]
    expect(humilityLine(key)).toContain(humilityOf(key)!.text)
  })
})
