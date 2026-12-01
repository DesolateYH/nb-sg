import { describe, it, expect } from 'vitest'
import { R8D2153, r8d2153Of, r8d2153Line, r8d2153Level, isR8D2153, r8d2153Ids } from '../shared/social/npcR8d2153'

describe('NPC 刚直姿', () => {
  it('每人都有刚直姿记录', () => {
    for (const key of Object.keys(R8D2153)) {
      const v = r8d2153Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2153Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2153)[0]
    const v = r8d2153Of(key)!
    v.text = '污染'
    expect(r8d2153Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2153Of(bad)).toBeNull()
      expect(r8d2153Line(bad)).toBe('')
      expect(r8d2153Level(bad)).toBe(0)
      expect(isR8D2153(bad)).toBe(false)
    }
  })

  it('r8d2153Ids 与表键一致', () => {
    expect(r8d2153Ids()).toEqual(Object.keys(R8D2153))
  })

  it('r8d2153Level / isR8D2153 一致', () => {
    for (const key of Object.keys(R8D2153)) expect(r8d2153Level(key)).toBe(r8d2153Of(key)!.level)
    const hit = Object.keys(R8D2153).find((k) => r8d2153Level(k) >= 3)!
    expect(isR8D2153(hit)).toBe(true)
    expect(isR8D2153('nope')).toBe(false)
  })

  it('r8d2153Line 含文字', () => {
    const key = Object.keys(R8D2153)[0]
    expect(r8d2153Line(key)).toContain(r8d2153Of(key)!.text)
  })
})
