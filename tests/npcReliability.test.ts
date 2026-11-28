import { describe, it, expect } from 'vitest'
import { RELIABILITIES, reliabilityOf, reliabilityLine, reliabilityLevel, isReliable, reliabilityIds } from '../shared/social/npcReliability'

describe('NPC 可靠', () => {
  it('每人都有可靠记录', () => {
    for (const key of Object.keys(RELIABILITIES)) {
      const v = reliabilityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('reliabilityOf 返回副本，未知给 null', () => {
    const key = Object.keys(RELIABILITIES)[0]
    const v = reliabilityOf(key)!
    v.text = '污染'
    expect(reliabilityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(reliabilityOf(bad)).toBeNull()
      expect(reliabilityLine(bad)).toBe('')
      expect(reliabilityLevel(bad)).toBe(0)
      expect(isReliable(bad)).toBe(false)
    }
  })

  it('reliabilityIds 与表键一致', () => {
    expect(reliabilityIds()).toEqual(Object.keys(RELIABILITIES))
  })

  it('reliabilityLevel / isReliable 一致', () => {
    for (const key of Object.keys(RELIABILITIES)) expect(reliabilityLevel(key)).toBe(reliabilityOf(key)!.level)
    const hit = Object.keys(RELIABILITIES).find((k) => reliabilityLevel(k) >= 7)!
    expect(isReliable(hit)).toBe(true)
    expect(isReliable('nope')).toBe(false)
  })

  it('reliabilityLine 含文字', () => {
    const key = Object.keys(RELIABILITIES)[0]
    expect(reliabilityLine(key)).toContain(reliabilityOf(key)!.text)
  })
})
