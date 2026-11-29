import { describe, it, expect } from 'vitest'
import { R8D0779, r8d0779Of, r8d0779Line, r8d0779Level, isR8D0779, r8d0779Ids } from '../shared/social/npcR8d0779'

describe('NPC 细腻骨', () => {
  it('每人都有细腻骨记录', () => {
    for (const key of Object.keys(R8D0779)) {
      const v = r8d0779Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0779Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0779)[0]
    const v = r8d0779Of(key)!
    v.text = '污染'
    expect(r8d0779Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0779Of(bad)).toBeNull()
      expect(r8d0779Line(bad)).toBe('')
      expect(r8d0779Level(bad)).toBe(0)
      expect(isR8D0779(bad)).toBe(false)
    }
  })

  it('r8d0779Ids 与表键一致', () => {
    expect(r8d0779Ids()).toEqual(Object.keys(R8D0779))
  })

  it('r8d0779Level / isR8D0779 一致', () => {
    for (const key of Object.keys(R8D0779)) expect(r8d0779Level(key)).toBe(r8d0779Of(key)!.level)
    const hit = Object.keys(R8D0779).find((k) => r8d0779Level(k) >= 4)!
    expect(isR8D0779(hit)).toBe(true)
    expect(isR8D0779('nope')).toBe(false)
  })

  it('r8d0779Line 含文字', () => {
    const key = Object.keys(R8D0779)[0]
    expect(r8d0779Line(key)).toContain(r8d0779Of(key)!.text)
  })
})
