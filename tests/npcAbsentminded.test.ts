import { describe, it, expect } from 'vitest'
import { ABSENTMINDEDS, absentmindedOf, absentmindedLine, absentmindedLevel, isAbsentminded, absentmindedIds } from '../shared/social/npcAbsentminded'

describe('NPC 走神', () => {
  it('每人都有走神记录', () => {
    for (const key of Object.keys(ABSENTMINDEDS)) {
      const v = absentmindedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('absentmindedOf 返回副本，未知给 null', () => {
    const key = Object.keys(ABSENTMINDEDS)[0]
    const v = absentmindedOf(key)!
    v.text = '污染'
    expect(absentmindedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(absentmindedOf(bad)).toBeNull()
      expect(absentmindedLine(bad)).toBe('')
      expect(absentmindedLevel(bad)).toBe(0)
      expect(isAbsentminded(bad)).toBe(false)
    }
  })

  it('absentmindedIds 与表键一致', () => {
    expect(absentmindedIds()).toEqual(Object.keys(ABSENTMINDEDS))
  })

  it('absentmindedLevel / isAbsentminded 一致', () => {
    for (const key of Object.keys(ABSENTMINDEDS)) expect(absentmindedLevel(key)).toBe(absentmindedOf(key)!.level)
    const hit = Object.keys(ABSENTMINDEDS).find((k) => absentmindedLevel(k) >= 6)!
    expect(isAbsentminded(hit)).toBe(true)
    expect(isAbsentminded('nope')).toBe(false)
  })

  it('absentmindedLine 含文字', () => {
    const key = Object.keys(ABSENTMINDEDS)[0]
    expect(absentmindedLine(key)).toContain(absentmindedOf(key)!.text)
  })
})
