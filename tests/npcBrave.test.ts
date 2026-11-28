import { describe, it, expect } from 'vitest'
import { BRAVES, braveOf, braveLine, braveLevel, isBrave, braveIds } from '../shared/social/npcBrave'

describe('NPC 勇敢', () => {
  it('每人都有勇敢记录', () => {
    for (const key of Object.keys(BRAVES)) {
      const v = braveOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('braveOf 返回副本，未知给 null', () => {
    const key = Object.keys(BRAVES)[0]
    const v = braveOf(key)!
    v.text = '污染'
    expect(braveOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(braveOf(bad)).toBeNull()
      expect(braveLine(bad)).toBe('')
      expect(braveLevel(bad)).toBe(0)
      expect(isBrave(bad)).toBe(false)
    }
  })

  it('braveIds 与表键一致', () => {
    expect(braveIds()).toEqual(Object.keys(BRAVES))
  })

  it('braveLevel / isBrave 一致', () => {
    for (const key of Object.keys(BRAVES)) expect(braveLevel(key)).toBe(braveOf(key)!.level)
    const hit = Object.keys(BRAVES).find((k) => braveLevel(k) >= 7)!
    expect(isBrave(hit)).toBe(true)
    expect(isBrave('nope')).toBe(false)
  })

  it('braveLine 含文字', () => {
    const key = Object.keys(BRAVES)[0]
    expect(braveLine(key)).toContain(braveOf(key)!.text)
  })
})
