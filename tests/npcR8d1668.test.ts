import { describe, it, expect } from 'vitest'
import { R8D1668, r8d1668Of, r8d1668Line, r8d1668Level, isR8D1668, r8d1668Ids } from '../shared/social/npcR8d1668'

describe('NPC 勇猛识', () => {
  it('每人都有勇猛识记录', () => {
    for (const key of Object.keys(R8D1668)) {
      const v = r8d1668Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1668Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1668)[0]
    const v = r8d1668Of(key)!
    v.text = '污染'
    expect(r8d1668Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1668Of(bad)).toBeNull()
      expect(r8d1668Line(bad)).toBe('')
      expect(r8d1668Level(bad)).toBe(0)
      expect(isR8D1668(bad)).toBe(false)
    }
  })

  it('r8d1668Ids 与表键一致', () => {
    expect(r8d1668Ids()).toEqual(Object.keys(R8D1668))
  })

  it('r8d1668Level / isR8D1668 一致', () => {
    for (const key of Object.keys(R8D1668)) expect(r8d1668Level(key)).toBe(r8d1668Of(key)!.level)
    const hit = Object.keys(R8D1668).find((k) => r8d1668Level(k) >= 3)!
    expect(isR8D1668(hit)).toBe(true)
    expect(isR8D1668('nope')).toBe(false)
  })

  it('r8d1668Line 含文字', () => {
    const key = Object.keys(R8D1668)[0]
    expect(r8d1668Line(key)).toContain(r8d1668Of(key)!.text)
  })
})
