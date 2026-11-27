import { describe, it, expect } from 'vitest'
import { FERVENTS, ferventOf, ferventLine, ferventLevel, isFervent, ferventIds } from '../shared/social/npcFervent'

describe('NPC 热切', () => {
  it('每人都有热切记录', () => {
    for (const key of Object.keys(FERVENTS)) {
      const v = ferventOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('ferventOf 返回副本，未知给 null', () => {
    const key = Object.keys(FERVENTS)[0]
    const v = ferventOf(key)!
    v.text = '污染'
    expect(ferventOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(ferventOf(bad)).toBeNull()
      expect(ferventLine(bad)).toBe('')
      expect(ferventLevel(bad)).toBe(0)
      expect(isFervent(bad)).toBe(false)
    }
  })

  it('ferventIds 与表键一致', () => {
    expect(ferventIds()).toEqual(Object.keys(FERVENTS))
  })

  it('ferventLevel / isFervent 一致', () => {
    for (const key of Object.keys(FERVENTS)) expect(ferventLevel(key)).toBe(ferventOf(key)!.level)
    const hit = Object.keys(FERVENTS).find((k) => ferventLevel(k) >= 7)!
    expect(isFervent(hit)).toBe(true)
    expect(isFervent('nope')).toBe(false)
  })

  it('ferventLine 含文字', () => {
    const key = Object.keys(FERVENTS)[0]
    expect(ferventLine(key)).toContain(ferventOf(key)!.text)
  })
})
