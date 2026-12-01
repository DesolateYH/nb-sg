import { describe, it, expect } from 'vitest'
import { R8D2779, r8d2779Of, r8d2779Line, r8d2779Level, isR8D2779, r8d2779Ids } from '../shared/social/npcR8d2779'

describe('NPC 细腻朗', () => {
  it('每人都有细腻朗记录', () => {
    for (const key of Object.keys(R8D2779)) {
      const v = r8d2779Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2779Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2779)[0]
    const v = r8d2779Of(key)!
    v.text = '污染'
    expect(r8d2779Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2779Of(bad)).toBeNull()
      expect(r8d2779Line(bad)).toBe('')
      expect(r8d2779Level(bad)).toBe(0)
      expect(isR8D2779(bad)).toBe(false)
    }
  })

  it('r8d2779Ids 与表键一致', () => {
    expect(r8d2779Ids()).toEqual(Object.keys(R8D2779))
  })

  it('r8d2779Level / isR8D2779 一致', () => {
    for (const key of Object.keys(R8D2779)) expect(r8d2779Level(key)).toBe(r8d2779Of(key)!.level)
    const hit = Object.keys(R8D2779).find((k) => r8d2779Level(k) >= 4)!
    expect(isR8D2779(hit)).toBe(true)
    expect(isR8D2779('nope')).toBe(false)
  })

  it('r8d2779Line 含文字', () => {
    const key = Object.keys(R8D2779)[0]
    expect(r8d2779Line(key)).toContain(r8d2779Of(key)!.text)
  })
})
