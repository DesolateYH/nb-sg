import { describe, it, expect } from 'vitest'
import { R8D0378, r8d0378Of, r8d0378Line, r8d0378Level, isR8D0378, r8d0378Ids } from '../shared/social/npcR8d0378'

describe('NPC 真诚心', () => {
  it('每人都有真诚心记录', () => {
    for (const key of Object.keys(R8D0378)) {
      const v = r8d0378Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0378Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0378)[0]
    const v = r8d0378Of(key)!
    v.text = '污染'
    expect(r8d0378Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0378Of(bad)).toBeNull()
      expect(r8d0378Line(bad)).toBe('')
      expect(r8d0378Level(bad)).toBe(0)
      expect(isR8D0378(bad)).toBe(false)
    }
  })

  it('r8d0378Ids 与表键一致', () => {
    expect(r8d0378Ids()).toEqual(Object.keys(R8D0378))
  })

  it('r8d0378Level / isR8D0378 一致', () => {
    for (const key of Object.keys(R8D0378)) expect(r8d0378Level(key)).toBe(r8d0378Of(key)!.level)
    const hit = Object.keys(R8D0378).find((k) => r8d0378Level(k) >= 3)!
    expect(isR8D0378(hit)).toBe(true)
    expect(isR8D0378('nope')).toBe(false)
  })

  it('r8d0378Line 含文字', () => {
    const key = Object.keys(R8D0378)[0]
    expect(r8d0378Line(key)).toContain(r8d0378Of(key)!.text)
  })
})
