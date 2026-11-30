import { describe, it, expect } from 'vitest'
import { R8D1102, r8d1102Of, r8d1102Line, r8d1102Level, isR8D1102, r8d1102Ids } from '../shared/social/npcR8d1102'

describe('NPC 睿智情', () => {
  it('每人都有睿智情记录', () => {
    for (const key of Object.keys(R8D1102)) {
      const v = r8d1102Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1102Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1102)[0]
    const v = r8d1102Of(key)!
    v.text = '污染'
    expect(r8d1102Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1102Of(bad)).toBeNull()
      expect(r8d1102Line(bad)).toBe('')
      expect(r8d1102Level(bad)).toBe(0)
      expect(isR8D1102(bad)).toBe(false)
    }
  })

  it('r8d1102Ids 与表键一致', () => {
    expect(r8d1102Ids()).toEqual(Object.keys(R8D1102))
  })

  it('r8d1102Level / isR8D1102 一致', () => {
    for (const key of Object.keys(R8D1102)) expect(r8d1102Level(key)).toBe(r8d1102Of(key)!.level)
    const hit = Object.keys(R8D1102).find((k) => r8d1102Level(k) >= 2)!
    expect(isR8D1102(hit)).toBe(true)
    expect(isR8D1102('nope')).toBe(false)
  })

  it('r8d1102Line 含文字', () => {
    const key = Object.keys(R8D1102)[0]
    expect(r8d1102Line(key)).toContain(r8d1102Of(key)!.text)
  })
})
