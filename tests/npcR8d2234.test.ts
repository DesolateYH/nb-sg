import { describe, it, expect } from 'vitest'
import { R8D2234, r8d2234Of, r8d2234Line, r8d2234Level, isR8D2234, r8d2234Ids } from '../shared/social/npcR8d2234'

describe('NPC 乐观态', () => {
  it('每人都有乐观态记录', () => {
    for (const key of Object.keys(R8D2234)) {
      const v = r8d2234Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2234Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2234)[0]
    const v = r8d2234Of(key)!
    v.text = '污染'
    expect(r8d2234Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2234Of(bad)).toBeNull()
      expect(r8d2234Line(bad)).toBe('')
      expect(r8d2234Level(bad)).toBe(0)
      expect(isR8D2234(bad)).toBe(false)
    }
  })

  it('r8d2234Ids 与表键一致', () => {
    expect(r8d2234Ids()).toEqual(Object.keys(R8D2234))
  })

  it('r8d2234Level / isR8D2234 一致', () => {
    for (const key of Object.keys(R8D2234)) expect(r8d2234Level(key)).toBe(r8d2234Of(key)!.level)
    const hit = Object.keys(R8D2234).find((k) => r8d2234Level(k) >= 4)!
    expect(isR8D2234(hit)).toBe(true)
    expect(isR8D2234('nope')).toBe(false)
  })

  it('r8d2234Line 含文字', () => {
    const key = Object.keys(R8D2234)[0]
    expect(r8d2234Line(key)).toContain(r8d2234Of(key)!.text)
  })
})
