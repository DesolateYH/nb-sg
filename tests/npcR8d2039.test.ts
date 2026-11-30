import { describe, it, expect } from 'vitest'
import { R8D2039, r8d2039Of, r8d2039Line, r8d2039Level, isR8D2039, r8d2039Ids } from '../shared/social/npcR8d2039'

describe('NPC 温和风', () => {
  it('每人都有温和风记录', () => {
    for (const key of Object.keys(R8D2039)) {
      const v = r8d2039Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2039Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2039)[0]
    const v = r8d2039Of(key)!
    v.text = '污染'
    expect(r8d2039Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2039Of(bad)).toBeNull()
      expect(r8d2039Line(bad)).toBe('')
      expect(r8d2039Level(bad)).toBe(0)
      expect(isR8D2039(bad)).toBe(false)
    }
  })

  it('r8d2039Ids 与表键一致', () => {
    expect(r8d2039Ids()).toEqual(Object.keys(R8D2039))
  })

  it('r8d2039Level / isR8D2039 一致', () => {
    for (const key of Object.keys(R8D2039)) expect(r8d2039Level(key)).toBe(r8d2039Of(key)!.level)
    const hit = Object.keys(R8D2039).find((k) => r8d2039Level(k) >= 4)!
    expect(isR8D2039(hit)).toBe(true)
    expect(isR8D2039('nope')).toBe(false)
  })

  it('r8d2039Line 含文字', () => {
    const key = Object.keys(R8D2039)[0]
    expect(r8d2039Line(key)).toContain(r8d2039Of(key)!.text)
  })
})
