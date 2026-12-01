import { describe, it, expect } from 'vitest'
import { R8D2682, r8d2682Of, r8d2682Line, r8d2682Level, isR8D2682, r8d2682Ids } from '../shared/social/npcR8d2682'

describe('NPC 周到韧', () => {
  it('每人都有周到韧记录', () => {
    for (const key of Object.keys(R8D2682)) {
      const v = r8d2682Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2682Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2682)[0]
    const v = r8d2682Of(key)!
    v.text = '污染'
    expect(r8d2682Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2682Of(bad)).toBeNull()
      expect(r8d2682Line(bad)).toBe('')
      expect(r8d2682Level(bad)).toBe(0)
      expect(isR8D2682(bad)).toBe(false)
    }
  })

  it('r8d2682Ids 与表键一致', () => {
    expect(r8d2682Ids()).toEqual(Object.keys(R8D2682))
  })

  it('r8d2682Level / isR8D2682 一致', () => {
    for (const key of Object.keys(R8D2682)) expect(r8d2682Level(key)).toBe(r8d2682Of(key)!.level)
    const hit = Object.keys(R8D2682).find((k) => r8d2682Level(k) >= 2)!
    expect(isR8D2682(hit)).toBe(true)
    expect(isR8D2682('nope')).toBe(false)
  })

  it('r8d2682Line 含文字', () => {
    const key = Object.keys(R8D2682)[0]
    expect(r8d2682Line(key)).toContain(r8d2682Of(key)!.text)
  })
})
