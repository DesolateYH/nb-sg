import { describe, it, expect } from 'vitest'
import { R8D1245, r8d1245Of, r8d1245Line, r8d1245Level, isR8D1245, r8d1245Ids } from '../shared/social/npcR8d1245'

describe('NPC 警觉意', () => {
  it('每人都有警觉意记录', () => {
    for (const key of Object.keys(R8D1245)) {
      const v = r8d1245Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1245Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1245)[0]
    const v = r8d1245Of(key)!
    v.text = '污染'
    expect(r8d1245Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1245Of(bad)).toBeNull()
      expect(r8d1245Line(bad)).toBe('')
      expect(r8d1245Level(bad)).toBe(0)
      expect(isR8D1245(bad)).toBe(false)
    }
  })

  it('r8d1245Ids 与表键一致', () => {
    expect(r8d1245Ids()).toEqual(Object.keys(R8D1245))
  })

  it('r8d1245Level / isR8D1245 一致', () => {
    for (const key of Object.keys(R8D1245)) expect(r8d1245Level(key)).toBe(r8d1245Of(key)!.level)
    const hit = Object.keys(R8D1245).find((k) => r8d1245Level(k) >= 5)!
    expect(isR8D1245(hit)).toBe(true)
    expect(isR8D1245('nope')).toBe(false)
  })

  it('r8d1245Line 含文字', () => {
    const key = Object.keys(R8D1245)[0]
    expect(r8d1245Line(key)).toContain(r8d1245Of(key)!.text)
  })
})
