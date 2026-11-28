import { describe, it, expect } from 'vitest'
import { R8D0153, r8d0153Of, r8d0153Line, r8d0153Level, isR8D0153, r8d0153Ids } from '../shared/social/npcR8d0153'

describe('NPC 刚直感', () => {
  it('每人都有刚直感记录', () => {
    for (const key of Object.keys(R8D0153)) {
      const v = r8d0153Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0153Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0153)[0]
    const v = r8d0153Of(key)!
    v.text = '污染'
    expect(r8d0153Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0153Of(bad)).toBeNull()
      expect(r8d0153Line(bad)).toBe('')
      expect(r8d0153Level(bad)).toBe(0)
      expect(isR8D0153(bad)).toBe(false)
    }
  })

  it('r8d0153Ids 与表键一致', () => {
    expect(r8d0153Ids()).toEqual(Object.keys(R8D0153))
  })

  it('r8d0153Level / isR8D0153 一致', () => {
    for (const key of Object.keys(R8D0153)) expect(r8d0153Level(key)).toBe(r8d0153Of(key)!.level)
    const hit = Object.keys(R8D0153).find((k) => r8d0153Level(k) >= 3)!
    expect(isR8D0153(hit)).toBe(true)
    expect(isR8D0153('nope')).toBe(false)
  })

  it('r8d0153Line 含文字', () => {
    const key = Object.keys(R8D0153)[0]
    expect(r8d0153Line(key)).toContain(r8d0153Of(key)!.text)
  })
})
