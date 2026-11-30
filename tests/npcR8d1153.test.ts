import { describe, it, expect } from 'vitest'
import { R8D1153, r8d1153Of, r8d1153Line, r8d1153Level, isR8D1153, r8d1153Ids } from '../shared/social/npcR8d1153'

describe('NPC 刚直情', () => {
  it('每人都有刚直情记录', () => {
    for (const key of Object.keys(R8D1153)) {
      const v = r8d1153Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1153Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1153)[0]
    const v = r8d1153Of(key)!
    v.text = '污染'
    expect(r8d1153Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1153Of(bad)).toBeNull()
      expect(r8d1153Line(bad)).toBe('')
      expect(r8d1153Level(bad)).toBe(0)
      expect(isR8D1153(bad)).toBe(false)
    }
  })

  it('r8d1153Ids 与表键一致', () => {
    expect(r8d1153Ids()).toEqual(Object.keys(R8D1153))
  })

  it('r8d1153Level / isR8D1153 一致', () => {
    for (const key of Object.keys(R8D1153)) expect(r8d1153Level(key)).toBe(r8d1153Of(key)!.level)
    const hit = Object.keys(R8D1153).find((k) => r8d1153Level(k) >= 3)!
    expect(isR8D1153(hit)).toBe(true)
    expect(isR8D1153('nope')).toBe(false)
  })

  it('r8d1153Line 含文字', () => {
    const key = Object.keys(R8D1153)[0]
    expect(r8d1153Line(key)).toContain(r8d1153Of(key)!.text)
  })
})
