import { describe, it, expect } from 'vitest'
import { R8D0800, r8d0800Of, r8d0800Line, r8d0800Level, isR8D0800, r8d0800Ids } from '../shared/social/npcR8d0800'

describe('NPC 灵巧骨', () => {
  it('每人都有灵巧骨记录', () => {
    for (const key of Object.keys(R8D0800)) {
      const v = r8d0800Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0800Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0800)[0]
    const v = r8d0800Of(key)!
    v.text = '污染'
    expect(r8d0800Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0800Of(bad)).toBeNull()
      expect(r8d0800Line(bad)).toBe('')
      expect(r8d0800Level(bad)).toBe(0)
      expect(isR8D0800(bad)).toBe(false)
    }
  })

  it('r8d0800Ids 与表键一致', () => {
    expect(r8d0800Ids()).toEqual(Object.keys(R8D0800))
  })

  it('r8d0800Level / isR8D0800 一致', () => {
    for (const key of Object.keys(R8D0800)) expect(r8d0800Level(key)).toBe(r8d0800Of(key)!.level)
    const hit = Object.keys(R8D0800).find((k) => r8d0800Level(k) >= 5)!
    expect(isR8D0800(hit)).toBe(true)
    expect(isR8D0800('nope')).toBe(false)
  })

  it('r8d0800Line 含文字', () => {
    const key = Object.keys(R8D0800)[0]
    expect(r8d0800Line(key)).toContain(r8d0800Of(key)!.text)
  })
})
