import { describe, it, expect } from 'vitest'
import { R8D0275, r8d0275Of, r8d0275Line, r8d0275Level, isR8D0275, r8d0275Ids } from '../shared/social/npcR8d0275'

describe('NPC 豪放性', () => {
  it('每人都有豪放性记录', () => {
    for (const key of Object.keys(R8D0275)) {
      const v = r8d0275Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0275Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0275)[0]
    const v = r8d0275Of(key)!
    v.text = '污染'
    expect(r8d0275Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0275Of(bad)).toBeNull()
      expect(r8d0275Line(bad)).toBe('')
      expect(r8d0275Level(bad)).toBe(0)
      expect(isR8D0275(bad)).toBe(false)
    }
  })

  it('r8d0275Ids 与表键一致', () => {
    expect(r8d0275Ids()).toEqual(Object.keys(R8D0275))
  })

  it('r8d0275Level / isR8D0275 一致', () => {
    for (const key of Object.keys(R8D0275)) expect(r8d0275Level(key)).toBe(r8d0275Of(key)!.level)
    const hit = Object.keys(R8D0275).find((k) => r8d0275Level(k) >= 5)!
    expect(isR8D0275(hit)).toBe(true)
    expect(isR8D0275('nope')).toBe(false)
  })

  it('r8d0275Line 含文字', () => {
    const key = Object.keys(R8D0275)[0]
    expect(r8d0275Line(key)).toContain(r8d0275Of(key)!.text)
  })
})
