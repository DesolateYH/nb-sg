import { describe, it, expect } from 'vitest'
import { CHEERFULS, cheerfulOf, cheerfulLine, cheerfulLevel, isCheerfulType, cheerfulIds } from '../shared/social/npcCheerful'

describe('NPC 开朗', () => {
  it('每人都有开朗记录', () => {
    for (const key of Object.keys(CHEERFULS)) {
      const v = cheerfulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('cheerfulOf 返回副本，未知给 null', () => {
    const key = Object.keys(CHEERFULS)[0]
    const v = cheerfulOf(key)!
    v.text = '污染'
    expect(cheerfulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cheerfulOf(bad)).toBeNull()
      expect(cheerfulLine(bad)).toBe('')
      expect(cheerfulLevel(bad)).toBe(0)
      expect(isCheerfulType(bad)).toBe(false)
    }
  })

  it('cheerfulIds 与表键一致', () => {
    expect(cheerfulIds()).toEqual(Object.keys(CHEERFULS))
  })

  it('cheerfulLevel / isCheerfulType 一致', () => {
    for (const key of Object.keys(CHEERFULS)) expect(cheerfulLevel(key)).toBe(cheerfulOf(key)!.level)
    const hit = Object.keys(CHEERFULS).find((k) => cheerfulLevel(k) >= 7)!
    expect(isCheerfulType(hit)).toBe(true)
    expect(isCheerfulType('nope')).toBe(false)
  })

  it('cheerfulLine 含文字', () => {
    const key = Object.keys(CHEERFULS)[0]
    expect(cheerfulLine(key)).toContain(cheerfulOf(key)!.text)
  })
})
