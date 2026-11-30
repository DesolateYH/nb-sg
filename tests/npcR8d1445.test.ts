import { describe, it, expect } from 'vitest'
import { R8D1445, r8d1445Of, r8d1445Line, r8d1445Level, isR8D1445, r8d1445Ids } from '../shared/social/npcR8d1445'

describe('NPC 警觉思', () => {
  it('每人都有警觉思记录', () => {
    for (const key of Object.keys(R8D1445)) {
      const v = r8d1445Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1445Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1445)[0]
    const v = r8d1445Of(key)!
    v.text = '污染'
    expect(r8d1445Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1445Of(bad)).toBeNull()
      expect(r8d1445Line(bad)).toBe('')
      expect(r8d1445Level(bad)).toBe(0)
      expect(isR8D1445(bad)).toBe(false)
    }
  })

  it('r8d1445Ids 与表键一致', () => {
    expect(r8d1445Ids()).toEqual(Object.keys(R8D1445))
  })

  it('r8d1445Level / isR8D1445 一致', () => {
    for (const key of Object.keys(R8D1445)) expect(r8d1445Level(key)).toBe(r8d1445Of(key)!.level)
    const hit = Object.keys(R8D1445).find((k) => r8d1445Level(k) >= 5)!
    expect(isR8D1445(hit)).toBe(true)
    expect(isR8D1445('nope')).toBe(false)
  })

  it('r8d1445Line 含文字', () => {
    const key = Object.keys(R8D1445)[0]
    expect(r8d1445Line(key)).toContain(r8d1445Of(key)!.text)
  })
})
