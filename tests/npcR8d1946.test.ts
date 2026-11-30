import { describe, it, expect } from 'vitest'
import { R8D1946, r8d1946Of, r8d1946Line, r8d1946Level, isR8D1946, r8d1946Ids } from '../shared/social/npcR8d1946'

describe('NPC 机警怀', () => {
  it('每人都有机警怀记录', () => {
    for (const key of Object.keys(R8D1946)) {
      const v = r8d1946Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1946Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1946)[0]
    const v = r8d1946Of(key)!
    v.text = '污染'
    expect(r8d1946Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1946Of(bad)).toBeNull()
      expect(r8d1946Line(bad)).toBe('')
      expect(r8d1946Level(bad)).toBe(0)
      expect(isR8D1946(bad)).toBe(false)
    }
  })

  it('r8d1946Ids 与表键一致', () => {
    expect(r8d1946Ids()).toEqual(Object.keys(R8D1946))
  })

  it('r8d1946Level / isR8D1946 一致', () => {
    for (const key of Object.keys(R8D1946)) expect(r8d1946Level(key)).toBe(r8d1946Of(key)!.level)
    const hit = Object.keys(R8D1946).find((k) => r8d1946Level(k) >= 1)!
    expect(isR8D1946(hit)).toBe(true)
    expect(isR8D1946('nope')).toBe(false)
  })

  it('r8d1946Line 含文字', () => {
    const key = Object.keys(R8D1946)[0]
    expect(r8d1946Line(key)).toContain(r8d1946Of(key)!.text)
  })
})
