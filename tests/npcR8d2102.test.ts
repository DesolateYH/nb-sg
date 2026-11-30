import { describe, it, expect } from 'vitest'
import { R8D2102, r8d2102Of, r8d2102Line, r8d2102Level, isR8D2102, r8d2102Ids } from '../shared/social/npcR8d2102'

describe('NPC 睿智姿', () => {
  it('每人都有睿智姿记录', () => {
    for (const key of Object.keys(R8D2102)) {
      const v = r8d2102Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2102Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2102)[0]
    const v = r8d2102Of(key)!
    v.text = '污染'
    expect(r8d2102Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2102Of(bad)).toBeNull()
      expect(r8d2102Line(bad)).toBe('')
      expect(r8d2102Level(bad)).toBe(0)
      expect(isR8D2102(bad)).toBe(false)
    }
  })

  it('r8d2102Ids 与表键一致', () => {
    expect(r8d2102Ids()).toEqual(Object.keys(R8D2102))
  })

  it('r8d2102Level / isR8D2102 一致', () => {
    for (const key of Object.keys(R8D2102)) expect(r8d2102Level(key)).toBe(r8d2102Of(key)!.level)
    const hit = Object.keys(R8D2102).find((k) => r8d2102Level(k) >= 2)!
    expect(isR8D2102(hit)).toBe(true)
    expect(isR8D2102('nope')).toBe(false)
  })

  it('r8d2102Line 含文字', () => {
    const key = Object.keys(R8D2102)[0]
    expect(r8d2102Line(key)).toContain(r8d2102Of(key)!.text)
  })
})
