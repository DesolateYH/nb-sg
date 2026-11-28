import { describe, it, expect } from 'vitest'
import { MALEVOLENTS, malevolentOf, malevolentLine, malevolentLevel, isMalevolent, malevolentIds } from '../shared/social/npcMalevolent'

describe('NPC 恶意', () => {
  it('每人都有恶意记录', () => {
    for (const key of Object.keys(MALEVOLENTS)) {
      const v = malevolentOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('malevolentOf 返回副本，未知给 null', () => {
    const key = Object.keys(MALEVOLENTS)[0]
    const v = malevolentOf(key)!
    v.text = '污染'
    expect(malevolentOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(malevolentOf(bad)).toBeNull()
      expect(malevolentLine(bad)).toBe('')
      expect(malevolentLevel(bad)).toBe(0)
      expect(isMalevolent(bad)).toBe(false)
    }
  })

  it('malevolentIds 与表键一致', () => {
    expect(malevolentIds()).toEqual(Object.keys(MALEVOLENTS))
  })

  it('malevolentLevel / isMalevolent 一致', () => {
    for (const key of Object.keys(MALEVOLENTS)) expect(malevolentLevel(key)).toBe(malevolentOf(key)!.level)
    const hit = Object.keys(MALEVOLENTS).find((k) => malevolentLevel(k) >= 6)!
    expect(isMalevolent(hit)).toBe(true)
    expect(isMalevolent('nope')).toBe(false)
  })

  it('malevolentLine 含文字', () => {
    const key = Object.keys(MALEVOLENTS)[0]
    expect(malevolentLine(key)).toContain(malevolentOf(key)!.text)
  })
})
