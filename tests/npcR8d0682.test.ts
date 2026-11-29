import { describe, it, expect } from 'vitest'
import { R8D0682, r8d0682Of, r8d0682Line, r8d0682Level, isR8D0682, r8d0682Ids } from '../shared/social/npcR8d0682'

describe('NPC 周到韵', () => {
  it('每人都有周到韵记录', () => {
    for (const key of Object.keys(R8D0682)) {
      const v = r8d0682Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0682Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0682)[0]
    const v = r8d0682Of(key)!
    v.text = '污染'
    expect(r8d0682Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0682Of(bad)).toBeNull()
      expect(r8d0682Line(bad)).toBe('')
      expect(r8d0682Level(bad)).toBe(0)
      expect(isR8D0682(bad)).toBe(false)
    }
  })

  it('r8d0682Ids 与表键一致', () => {
    expect(r8d0682Ids()).toEqual(Object.keys(R8D0682))
  })

  it('r8d0682Level / isR8D0682 一致', () => {
    for (const key of Object.keys(R8D0682)) expect(r8d0682Level(key)).toBe(r8d0682Of(key)!.level)
    const hit = Object.keys(R8D0682).find((k) => r8d0682Level(k) >= 2)!
    expect(isR8D0682(hit)).toBe(true)
    expect(isR8D0682('nope')).toBe(false)
  })

  it('r8d0682Line 含文字', () => {
    const key = Object.keys(R8D0682)[0]
    expect(r8d0682Line(key)).toContain(r8d0682Of(key)!.text)
  })
})
