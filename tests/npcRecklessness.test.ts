import { describe, it, expect } from 'vitest'
import { RECKLESSES, recklessnessOf, recklessnessLine, recklessnessLevel, isReckless, recklessnessIds } from '../shared/social/npcRecklessness'

describe('NPC 鲁莽', () => {
  it('每人都有鲁莽记录', () => {
    for (const key of Object.keys(RECKLESSES)) {
      const v = recklessnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('recklessnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(RECKLESSES)[0]
    const v = recklessnessOf(key)!
    v.text = '污染'
    expect(recklessnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(recklessnessOf(bad)).toBeNull()
      expect(recklessnessLine(bad)).toBe('')
      expect(recklessnessLevel(bad)).toBe(0)
      expect(isReckless(bad)).toBe(false)
    }
  })

  it('recklessnessIds 与表键一致', () => {
    expect(recklessnessIds()).toEqual(Object.keys(RECKLESSES))
  })

  it('recklessnessLevel / isReckless 一致', () => {
    for (const key of Object.keys(RECKLESSES)) expect(recklessnessLevel(key)).toBe(recklessnessOf(key)!.level)
    const hit = Object.keys(RECKLESSES).find((k) => recklessnessLevel(k) >= 7)!
    expect(isReckless(hit)).toBe(true)
    expect(isReckless('nope')).toBe(false)
  })

  it('recklessnessLine 含文字', () => {
    const key = Object.keys(RECKLESSES)[0]
    expect(recklessnessLine(key)).toContain(recklessnessOf(key)!.text)
  })
})
