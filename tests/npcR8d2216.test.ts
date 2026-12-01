import { describe, it, expect } from 'vitest'
import { R8D2216, r8d2216Of, r8d2216Line, r8d2216Level, isR8D2216, r8d2216Ids } from '../shared/social/npcR8d2216'

describe('NPC 倔强态', () => {
  it('每人都有倔强态记录', () => {
    for (const key of Object.keys(R8D2216)) {
      const v = r8d2216Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2216Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2216)[0]
    const v = r8d2216Of(key)!
    v.text = '污染'
    expect(r8d2216Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2216Of(bad)).toBeNull()
      expect(r8d2216Line(bad)).toBe('')
      expect(r8d2216Level(bad)).toBe(0)
      expect(isR8D2216(bad)).toBe(false)
    }
  })

  it('r8d2216Ids 与表键一致', () => {
    expect(r8d2216Ids()).toEqual(Object.keys(R8D2216))
  })

  it('r8d2216Level / isR8D2216 一致', () => {
    for (const key of Object.keys(R8D2216)) expect(r8d2216Level(key)).toBe(r8d2216Of(key)!.level)
    const hit = Object.keys(R8D2216).find((k) => r8d2216Level(k) >= 1)!
    expect(isR8D2216(hit)).toBe(true)
    expect(isR8D2216('nope')).toBe(false)
  })

  it('r8d2216Line 含文字', () => {
    const key = Object.keys(R8D2216)[0]
    expect(r8d2216Line(key)).toContain(r8d2216Of(key)!.text)
  })
})
