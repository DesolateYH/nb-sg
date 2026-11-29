import { describe, it, expect } from 'vitest'
import { R8D0668, r8d0668Of, r8d0668Line, r8d0668Level, isR8D0668, r8d0668Ids } from '../shared/social/npcR8d0668'

describe('NPC 勇猛韵', () => {
  it('每人都有勇猛韵记录', () => {
    for (const key of Object.keys(R8D0668)) {
      const v = r8d0668Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0668Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0668)[0]
    const v = r8d0668Of(key)!
    v.text = '污染'
    expect(r8d0668Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0668Of(bad)).toBeNull()
      expect(r8d0668Line(bad)).toBe('')
      expect(r8d0668Level(bad)).toBe(0)
      expect(isR8D0668(bad)).toBe(false)
    }
  })

  it('r8d0668Ids 与表键一致', () => {
    expect(r8d0668Ids()).toEqual(Object.keys(R8D0668))
  })

  it('r8d0668Level / isR8D0668 一致', () => {
    for (const key of Object.keys(R8D0668)) expect(r8d0668Level(key)).toBe(r8d0668Of(key)!.level)
    const hit = Object.keys(R8D0668).find((k) => r8d0668Level(k) >= 3)!
    expect(isR8D0668(hit)).toBe(true)
    expect(isR8D0668('nope')).toBe(false)
  })

  it('r8d0668Line 含文字', () => {
    const key = Object.keys(R8D0668)[0]
    expect(r8d0668Line(key)).toContain(r8d0668Of(key)!.text)
  })
})
