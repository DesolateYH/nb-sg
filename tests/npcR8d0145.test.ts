import { describe, it, expect } from 'vitest'
import { R8D0145, r8d0145Of, r8d0145Line, r8d0145Level, isR8D0145, r8d0145Ids } from '../shared/social/npcR8d0145'

describe('NPC 警觉感', () => {
  it('每人都有警觉感记录', () => {
    for (const key of Object.keys(R8D0145)) {
      const v = r8d0145Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0145Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0145)[0]
    const v = r8d0145Of(key)!
    v.text = '污染'
    expect(r8d0145Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0145Of(bad)).toBeNull()
      expect(r8d0145Line(bad)).toBe('')
      expect(r8d0145Level(bad)).toBe(0)
      expect(isR8D0145(bad)).toBe(false)
    }
  })

  it('r8d0145Ids 与表键一致', () => {
    expect(r8d0145Ids()).toEqual(Object.keys(R8D0145))
  })

  it('r8d0145Level / isR8D0145 一致', () => {
    for (const key of Object.keys(R8D0145)) expect(r8d0145Level(key)).toBe(r8d0145Of(key)!.level)
    const hit = Object.keys(R8D0145).find((k) => r8d0145Level(k) >= 5)!
    expect(isR8D0145(hit)).toBe(true)
    expect(isR8D0145('nope')).toBe(false)
  })

  it('r8d0145Line 含文字', () => {
    const key = Object.keys(R8D0145)[0]
    expect(r8d0145Line(key)).toContain(r8d0145Of(key)!.text)
  })
})
