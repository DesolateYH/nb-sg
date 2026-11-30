import { describe, it, expect } from 'vitest'
import { R8D1837, r8d1837Of, r8d1837Line, r8d1837Level, isR8D1837, r8d1837Ids } from '../shared/social/npcR8d1837'

describe('NPC 宽容格', () => {
  it('每人都有宽容格记录', () => {
    for (const key of Object.keys(R8D1837)) {
      const v = r8d1837Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1837Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1837)[0]
    const v = r8d1837Of(key)!
    v.text = '污染'
    expect(r8d1837Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1837Of(bad)).toBeNull()
      expect(r8d1837Line(bad)).toBe('')
      expect(r8d1837Level(bad)).toBe(0)
      expect(isR8D1837(bad)).toBe(false)
    }
  })

  it('r8d1837Ids 与表键一致', () => {
    expect(r8d1837Ids()).toEqual(Object.keys(R8D1837))
  })

  it('r8d1837Level / isR8D1837 一致', () => {
    for (const key of Object.keys(R8D1837)) expect(r8d1837Level(key)).toBe(r8d1837Of(key)!.level)
    const hit = Object.keys(R8D1837).find((k) => r8d1837Level(k) >= 2)!
    expect(isR8D1837(hit)).toBe(true)
    expect(isR8D1837('nope')).toBe(false)
  })

  it('r8d1837Line 含文字', () => {
    const key = Object.keys(R8D1837)[0]
    expect(r8d1837Line(key)).toContain(r8d1837Of(key)!.text)
  })
})
