import { describe, it, expect } from 'vitest'
import { R8D2245, r8d2245Of, r8d2245Line, r8d2245Level, isR8D2245, r8d2245Ids } from '../shared/social/npcR8d2245'

describe('NPC 警觉态', () => {
  it('每人都有警觉态记录', () => {
    for (const key of Object.keys(R8D2245)) {
      const v = r8d2245Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2245Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2245)[0]
    const v = r8d2245Of(key)!
    v.text = '污染'
    expect(r8d2245Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2245Of(bad)).toBeNull()
      expect(r8d2245Line(bad)).toBe('')
      expect(r8d2245Level(bad)).toBe(0)
      expect(isR8D2245(bad)).toBe(false)
    }
  })

  it('r8d2245Ids 与表键一致', () => {
    expect(r8d2245Ids()).toEqual(Object.keys(R8D2245))
  })

  it('r8d2245Level / isR8D2245 一致', () => {
    for (const key of Object.keys(R8D2245)) expect(r8d2245Level(key)).toBe(r8d2245Of(key)!.level)
    const hit = Object.keys(R8D2245).find((k) => r8d2245Level(k) >= 5)!
    expect(isR8D2245(hit)).toBe(true)
    expect(isR8D2245('nope')).toBe(false)
  })

  it('r8d2245Line 含文字', () => {
    const key = Object.keys(R8D2245)[0]
    expect(r8d2245Line(key)).toContain(r8d2245Of(key)!.text)
  })
})
