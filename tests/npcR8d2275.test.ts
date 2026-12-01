import { describe, it, expect } from 'vitest'
import { R8D2275, r8d2275Of, r8d2275Line, r8d2275Level, isR8D2275, r8d2275Ids } from '../shared/social/npcR8d2275'

describe('NPC 豪放态', () => {
  it('每人都有豪放态记录', () => {
    for (const key of Object.keys(R8D2275)) {
      const v = r8d2275Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2275Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2275)[0]
    const v = r8d2275Of(key)!
    v.text = '污染'
    expect(r8d2275Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2275Of(bad)).toBeNull()
      expect(r8d2275Line(bad)).toBe('')
      expect(r8d2275Level(bad)).toBe(0)
      expect(isR8D2275(bad)).toBe(false)
    }
  })

  it('r8d2275Ids 与表键一致', () => {
    expect(r8d2275Ids()).toEqual(Object.keys(R8D2275))
  })

  it('r8d2275Level / isR8D2275 一致', () => {
    for (const key of Object.keys(R8D2275)) expect(r8d2275Level(key)).toBe(r8d2275Of(key)!.level)
    const hit = Object.keys(R8D2275).find((k) => r8d2275Level(k) >= 5)!
    expect(isR8D2275(hit)).toBe(true)
    expect(isR8D2275('nope')).toBe(false)
  })

  it('r8d2275Line 含文字', () => {
    const key = Object.keys(R8D2275)[0]
    expect(r8d2275Line(key)).toContain(r8d2275Of(key)!.text)
  })
})
