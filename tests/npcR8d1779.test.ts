import { describe, it, expect } from 'vitest'
import { R8D1779, r8d1779Of, r8d1779Line, r8d1779Level, isR8D1779, r8d1779Ids } from '../shared/social/npcR8d1779'

describe('NPC 细腻品', () => {
  it('每人都有细腻品记录', () => {
    for (const key of Object.keys(R8D1779)) {
      const v = r8d1779Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1779Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1779)[0]
    const v = r8d1779Of(key)!
    v.text = '污染'
    expect(r8d1779Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1779Of(bad)).toBeNull()
      expect(r8d1779Line(bad)).toBe('')
      expect(r8d1779Level(bad)).toBe(0)
      expect(isR8D1779(bad)).toBe(false)
    }
  })

  it('r8d1779Ids 与表键一致', () => {
    expect(r8d1779Ids()).toEqual(Object.keys(R8D1779))
  })

  it('r8d1779Level / isR8D1779 一致', () => {
    for (const key of Object.keys(R8D1779)) expect(r8d1779Level(key)).toBe(r8d1779Of(key)!.level)
    const hit = Object.keys(R8D1779).find((k) => r8d1779Level(k) >= 4)!
    expect(isR8D1779(hit)).toBe(true)
    expect(isR8D1779('nope')).toBe(false)
  })

  it('r8d1779Line 含文字', () => {
    const key = Object.keys(R8D1779)[0]
    expect(r8d1779Line(key)).toContain(r8d1779Of(key)!.text)
  })
})
