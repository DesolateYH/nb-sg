import { describe, it, expect } from 'vitest'
import { HONESTIES, honestyOf, honestyLine, honestyLevel, isHonestType, honestyIds } from '../shared/social/npcHonesty'

describe('NPC 诚实', () => {
  it('每人都有诚实记录', () => {
    for (const key of Object.keys(HONESTIES)) {
      const v = honestyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('honestyOf 返回副本，未知给 null', () => {
    const key = Object.keys(HONESTIES)[0]
    const v = honestyOf(key)!
    v.text = '污染'
    expect(honestyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(honestyOf(bad)).toBeNull()
      expect(honestyLine(bad)).toBe('')
      expect(honestyLevel(bad)).toBe(0)
      expect(isHonestType(bad)).toBe(false)
    }
  })

  it('honestyIds 与表键一致', () => {
    expect(honestyIds()).toEqual(Object.keys(HONESTIES))
  })

  it('honestyLevel / isHonestType 一致', () => {
    for (const key of Object.keys(HONESTIES)) expect(honestyLevel(key)).toBe(honestyOf(key)!.level)
    const hit = Object.keys(HONESTIES).find((k) => honestyLevel(k) >= 7)!
    expect(isHonestType(hit)).toBe(true)
    expect(isHonestType('nope')).toBe(false)
  })

  it('honestyLine 含文字', () => {
    const key = Object.keys(HONESTIES)[0]
    expect(honestyLine(key)).toContain(honestyOf(key)!.text)
  })
})
