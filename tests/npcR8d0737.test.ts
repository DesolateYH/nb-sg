import { describe, it, expect } from 'vitest'
import { R8D0737, r8d0737Of, r8d0737Line, r8d0737Level, isR8D0737, r8d0737Ids } from '../shared/social/npcR8d0737'

describe('NPC 宽容骨', () => {
  it('每人都有宽容骨记录', () => {
    for (const key of Object.keys(R8D0737)) {
      const v = r8d0737Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0737Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0737)[0]
    const v = r8d0737Of(key)!
    v.text = '污染'
    expect(r8d0737Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0737Of(bad)).toBeNull()
      expect(r8d0737Line(bad)).toBe('')
      expect(r8d0737Level(bad)).toBe(0)
      expect(isR8D0737(bad)).toBe(false)
    }
  })

  it('r8d0737Ids 与表键一致', () => {
    expect(r8d0737Ids()).toEqual(Object.keys(R8D0737))
  })

  it('r8d0737Level / isR8D0737 一致', () => {
    for (const key of Object.keys(R8D0737)) expect(r8d0737Level(key)).toBe(r8d0737Of(key)!.level)
    const hit = Object.keys(R8D0737).find((k) => r8d0737Level(k) >= 2)!
    expect(isR8D0737(hit)).toBe(true)
    expect(isR8D0737('nope')).toBe(false)
  })

  it('r8d0737Line 含文字', () => {
    const key = Object.keys(R8D0737)[0]
    expect(r8d0737Line(key)).toContain(r8d0737Of(key)!.text)
  })
})
