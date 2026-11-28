import { describe, it, expect } from 'vitest'
import { R8D0147, r8d0147Of, r8d0147Line, r8d0147Level, isR8D0147, r8d0147Ids } from '../shared/social/npcR8d0147'

describe('NPC 精明感', () => {
  it('每人都有精明感记录', () => {
    for (const key of Object.keys(R8D0147)) {
      const v = r8d0147Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0147Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0147)[0]
    const v = r8d0147Of(key)!
    v.text = '污染'
    expect(r8d0147Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0147Of(bad)).toBeNull()
      expect(r8d0147Line(bad)).toBe('')
      expect(r8d0147Level(bad)).toBe(0)
      expect(isR8D0147(bad)).toBe(false)
    }
  })

  it('r8d0147Ids 与表键一致', () => {
    expect(r8d0147Ids()).toEqual(Object.keys(R8D0147))
  })

  it('r8d0147Level / isR8D0147 一致', () => {
    for (const key of Object.keys(R8D0147)) expect(r8d0147Level(key)).toBe(r8d0147Of(key)!.level)
    const hit = Object.keys(R8D0147).find((k) => r8d0147Level(k) >= 2)!
    expect(isR8D0147(hit)).toBe(true)
    expect(isR8D0147('nope')).toBe(false)
  })

  it('r8d0147Line 含文字', () => {
    const key = Object.keys(R8D0147)[0]
    expect(r8d0147Line(key)).toContain(r8d0147Of(key)!.text)
  })
})
