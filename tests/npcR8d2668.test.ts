import { describe, it, expect } from 'vitest'
import { R8D2668, r8d2668Of, r8d2668Line, r8d2668Level, isR8D2668, r8d2668Ids } from '../shared/social/npcR8d2668'

describe('NPC 勇猛韧', () => {
  it('每人都有勇猛韧记录', () => {
    for (const key of Object.keys(R8D2668)) {
      const v = r8d2668Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2668Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2668)[0]
    const v = r8d2668Of(key)!
    v.text = '污染'
    expect(r8d2668Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2668Of(bad)).toBeNull()
      expect(r8d2668Line(bad)).toBe('')
      expect(r8d2668Level(bad)).toBe(0)
      expect(isR8D2668(bad)).toBe(false)
    }
  })

  it('r8d2668Ids 与表键一致', () => {
    expect(r8d2668Ids()).toEqual(Object.keys(R8D2668))
  })

  it('r8d2668Level / isR8D2668 一致', () => {
    for (const key of Object.keys(R8D2668)) expect(r8d2668Level(key)).toBe(r8d2668Of(key)!.level)
    const hit = Object.keys(R8D2668).find((k) => r8d2668Level(k) >= 3)!
    expect(isR8D2668(hit)).toBe(true)
    expect(isR8D2668('nope')).toBe(false)
  })

  it('r8d2668Line 含文字', () => {
    const key = Object.keys(R8D2668)[0]
    expect(r8d2668Line(key)).toContain(r8d2668Of(key)!.text)
  })
})
