import { describe, it, expect } from 'vitest'
import { R8D0736, r8d0736Of, r8d0736Line, r8d0736Level, isR8D0736, r8d0736Ids } from '../shared/social/npcR8d0736'

describe('NPC 大度骨', () => {
  it('每人都有大度骨记录', () => {
    for (const key of Object.keys(R8D0736)) {
      const v = r8d0736Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0736Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0736)[0]
    const v = r8d0736Of(key)!
    v.text = '污染'
    expect(r8d0736Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0736Of(bad)).toBeNull()
      expect(r8d0736Line(bad)).toBe('')
      expect(r8d0736Level(bad)).toBe(0)
      expect(isR8D0736(bad)).toBe(false)
    }
  })

  it('r8d0736Ids 与表键一致', () => {
    expect(r8d0736Ids()).toEqual(Object.keys(R8D0736))
  })

  it('r8d0736Level / isR8D0736 一致', () => {
    for (const key of Object.keys(R8D0736)) expect(r8d0736Level(key)).toBe(r8d0736Of(key)!.level)
    const hit = Object.keys(R8D0736).find((k) => r8d0736Level(k) >= 1)!
    expect(isR8D0736(hit)).toBe(true)
    expect(isR8D0736('nope')).toBe(false)
  })

  it('r8d0736Line 含文字', () => {
    const key = Object.keys(R8D0736)[0]
    expect(r8d0736Line(key)).toContain(r8d0736Of(key)!.text)
  })
})
