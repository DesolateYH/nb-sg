import { describe, it, expect } from 'vitest'
import { FRAGILITIES, fragilityOf, fragilityLine, fragilityLevel, isFragile, fragilityIds } from '../shared/social/npcFragility'

describe('NPC 脆弱', () => {
  it('每人都有脆弱记录', () => {
    for (const key of Object.keys(FRAGILITIES)) {
      const v = fragilityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('fragilityOf 返回副本，未知给 null', () => {
    const key = Object.keys(FRAGILITIES)[0]
    const v = fragilityOf(key)!
    v.text = '污染'
    expect(fragilityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(fragilityOf(bad)).toBeNull()
      expect(fragilityLine(bad)).toBe('')
      expect(fragilityLevel(bad)).toBe(0)
      expect(isFragile(bad)).toBe(false)
    }
  })

  it('fragilityIds 与表键一致', () => {
    expect(fragilityIds()).toEqual(Object.keys(FRAGILITIES))
  })

  it('fragilityLevel / isFragile 一致', () => {
    for (const key of Object.keys(FRAGILITIES)) expect(fragilityLevel(key)).toBe(fragilityOf(key)!.level)
    const hit = Object.keys(FRAGILITIES).find((k) => fragilityLevel(k) >= 6)!
    expect(isFragile(hit)).toBe(true)
    expect(isFragile('nope')).toBe(false)
  })

  it('fragilityLine 含文字', () => {
    const key = Object.keys(FRAGILITIES)[0]
    expect(fragilityLine(key)).toContain(fragilityOf(key)!.text)
  })
})
