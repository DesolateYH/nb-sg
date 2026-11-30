import { describe, it, expect } from 'vitest'
import { R8D2147, r8d2147Of, r8d2147Line, r8d2147Level, isR8D2147, r8d2147Ids } from '../shared/social/npcR8d2147'

describe('NPC 精明姿', () => {
  it('每人都有精明姿记录', () => {
    for (const key of Object.keys(R8D2147)) {
      const v = r8d2147Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2147Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2147)[0]
    const v = r8d2147Of(key)!
    v.text = '污染'
    expect(r8d2147Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2147Of(bad)).toBeNull()
      expect(r8d2147Line(bad)).toBe('')
      expect(r8d2147Level(bad)).toBe(0)
      expect(isR8D2147(bad)).toBe(false)
    }
  })

  it('r8d2147Ids 与表键一致', () => {
    expect(r8d2147Ids()).toEqual(Object.keys(R8D2147))
  })

  it('r8d2147Level / isR8D2147 一致', () => {
    for (const key of Object.keys(R8D2147)) expect(r8d2147Level(key)).toBe(r8d2147Of(key)!.level)
    const hit = Object.keys(R8D2147).find((k) => r8d2147Level(k) >= 2)!
    expect(isR8D2147(hit)).toBe(true)
    expect(isR8D2147('nope')).toBe(false)
  })

  it('r8d2147Line 含文字', () => {
    const key = Object.keys(R8D2147)[0]
    expect(r8d2147Line(key)).toContain(r8d2147Of(key)!.text)
  })
})
