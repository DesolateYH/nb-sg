import { describe, it, expect } from 'vitest'
import { R8D2079, r8d2079Of, r8d2079Line, r8d2079Level, isR8D2079, r8d2079Ids } from '../shared/social/npcR8d2079'

describe('NPC 细腻风', () => {
  it('每人都有细腻风记录', () => {
    for (const key of Object.keys(R8D2079)) {
      const v = r8d2079Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2079Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2079)[0]
    const v = r8d2079Of(key)!
    v.text = '污染'
    expect(r8d2079Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2079Of(bad)).toBeNull()
      expect(r8d2079Line(bad)).toBe('')
      expect(r8d2079Level(bad)).toBe(0)
      expect(isR8D2079(bad)).toBe(false)
    }
  })

  it('r8d2079Ids 与表键一致', () => {
    expect(r8d2079Ids()).toEqual(Object.keys(R8D2079))
  })

  it('r8d2079Level / isR8D2079 一致', () => {
    for (const key of Object.keys(R8D2079)) expect(r8d2079Level(key)).toBe(r8d2079Of(key)!.level)
    const hit = Object.keys(R8D2079).find((k) => r8d2079Level(k) >= 4)!
    expect(isR8D2079(hit)).toBe(true)
    expect(isR8D2079('nope')).toBe(false)
  })

  it('r8d2079Line 含文字', () => {
    const key = Object.keys(R8D2079)[0]
    expect(r8d2079Line(key)).toContain(r8d2079Of(key)!.text)
  })
})
