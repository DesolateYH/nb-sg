import { describe, it, expect } from 'vitest'
import { EXTRAVAGANTS, extravagantOf, extravagantLine, extravagantLevel, isExtravagant, extravagantIds } from '../shared/social/npcExtravagant'

describe('NPC 铺张', () => {
  it('每人都有铺张记录', () => {
    for (const key of Object.keys(EXTRAVAGANTS)) {
      const v = extravagantOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('extravagantOf 返回副本，未知给 null', () => {
    const key = Object.keys(EXTRAVAGANTS)[0]
    const v = extravagantOf(key)!
    v.text = '污染'
    expect(extravagantOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(extravagantOf(bad)).toBeNull()
      expect(extravagantLine(bad)).toBe('')
      expect(extravagantLevel(bad)).toBe(0)
      expect(isExtravagant(bad)).toBe(false)
    }
  })

  it('extravagantIds 与表键一致', () => {
    expect(extravagantIds()).toEqual(Object.keys(EXTRAVAGANTS))
  })

  it('extravagantLevel / isExtravagant 一致', () => {
    for (const key of Object.keys(EXTRAVAGANTS)) expect(extravagantLevel(key)).toBe(extravagantOf(key)!.level)
    const hit = Object.keys(EXTRAVAGANTS).find((k) => extravagantLevel(k) >= 6)!
    expect(isExtravagant(hit)).toBe(true)
    expect(isExtravagant('nope')).toBe(false)
  })

  it('extravagantLine 含文字', () => {
    const key = Object.keys(EXTRAVAGANTS)[0]
    expect(extravagantLine(key)).toContain(extravagantOf(key)!.text)
  })
})
