import { describe, it, expect } from 'vitest'
import { R8D1145, r8d1145Of, r8d1145Line, r8d1145Level, isR8D1145, r8d1145Ids } from '../shared/social/npcR8d1145'

describe('NPC 警觉情', () => {
  it('每人都有警觉情记录', () => {
    for (const key of Object.keys(R8D1145)) {
      const v = r8d1145Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1145Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1145)[0]
    const v = r8d1145Of(key)!
    v.text = '污染'
    expect(r8d1145Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1145Of(bad)).toBeNull()
      expect(r8d1145Line(bad)).toBe('')
      expect(r8d1145Level(bad)).toBe(0)
      expect(isR8D1145(bad)).toBe(false)
    }
  })

  it('r8d1145Ids 与表键一致', () => {
    expect(r8d1145Ids()).toEqual(Object.keys(R8D1145))
  })

  it('r8d1145Level / isR8D1145 一致', () => {
    for (const key of Object.keys(R8D1145)) expect(r8d1145Level(key)).toBe(r8d1145Of(key)!.level)
    const hit = Object.keys(R8D1145).find((k) => r8d1145Level(k) >= 5)!
    expect(isR8D1145(hit)).toBe(true)
    expect(isR8D1145('nope')).toBe(false)
  })

  it('r8d1145Line 含文字', () => {
    const key = Object.keys(R8D1145)[0]
    expect(r8d1145Line(key)).toContain(r8d1145Of(key)!.text)
  })
})
