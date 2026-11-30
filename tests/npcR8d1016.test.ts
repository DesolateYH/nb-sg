import { describe, it, expect } from 'vitest'
import { R8D1016, r8d1016Of, r8d1016Line, r8d1016Level, isR8D1016, r8d1016Ids } from '../shared/social/npcR8d1016'

describe('NPC 倔强志', () => {
  it('每人都有倔强志记录', () => {
    for (const key of Object.keys(R8D1016)) {
      const v = r8d1016Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1016Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1016)[0]
    const v = r8d1016Of(key)!
    v.text = '污染'
    expect(r8d1016Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1016Of(bad)).toBeNull()
      expect(r8d1016Line(bad)).toBe('')
      expect(r8d1016Level(bad)).toBe(0)
      expect(isR8D1016(bad)).toBe(false)
    }
  })

  it('r8d1016Ids 与表键一致', () => {
    expect(r8d1016Ids()).toEqual(Object.keys(R8D1016))
  })

  it('r8d1016Level / isR8D1016 一致', () => {
    for (const key of Object.keys(R8D1016)) expect(r8d1016Level(key)).toBe(r8d1016Of(key)!.level)
    const hit = Object.keys(R8D1016).find((k) => r8d1016Level(k) >= 1)!
    expect(isR8D1016(hit)).toBe(true)
    expect(isR8D1016('nope')).toBe(false)
  })

  it('r8d1016Line 含文字', () => {
    const key = Object.keys(R8D1016)[0]
    expect(r8d1016Line(key)).toContain(r8d1016Of(key)!.text)
  })
})
