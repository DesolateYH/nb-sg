import { describe, it, expect } from 'vitest'
import { ARROGANTS, arrogantOf, arrogantLine, arrogantLevel, isArrogant, arrogantIds } from '../shared/social/npcArrogant'

describe('NPC 傲慢', () => {
  it('每人都有傲慢记录', () => {
    for (const key of Object.keys(ARROGANTS)) {
      const v = arrogantOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('arrogantOf 返回副本，未知给 null', () => {
    const key = Object.keys(ARROGANTS)[0]
    const v = arrogantOf(key)!
    v.text = '污染'
    expect(arrogantOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(arrogantOf(bad)).toBeNull()
      expect(arrogantLine(bad)).toBe('')
      expect(arrogantLevel(bad)).toBe(0)
      expect(isArrogant(bad)).toBe(false)
    }
  })

  it('arrogantIds 与表键一致', () => {
    expect(arrogantIds()).toEqual(Object.keys(ARROGANTS))
  })

  it('arrogantLevel / isArrogant 一致', () => {
    for (const key of Object.keys(ARROGANTS)) expect(arrogantLevel(key)).toBe(arrogantOf(key)!.level)
    const hit = Object.keys(ARROGANTS).find((k) => arrogantLevel(k) >= 6)!
    expect(isArrogant(hit)).toBe(true)
    expect(isArrogant('nope')).toBe(false)
  })

  it('arrogantLine 含文字', () => {
    const key = Object.keys(ARROGANTS)[0]
    expect(arrogantLine(key)).toContain(arrogantOf(key)!.text)
  })
})
