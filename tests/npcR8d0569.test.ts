import { describe, it, expect } from 'vitest'
import { R8D0569, r8d0569Of, r8d0569Line, r8d0569Level, isR8D0569, r8d0569Ids } from '../shared/social/npcR8d0569'

describe('NPC 英勇神', () => {
  it('每人都有英勇神记录', () => {
    for (const key of Object.keys(R8D0569)) {
      const v = r8d0569Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0569Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0569)[0]
    const v = r8d0569Of(key)!
    v.text = '污染'
    expect(r8d0569Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0569Of(bad)).toBeNull()
      expect(r8d0569Line(bad)).toBe('')
      expect(r8d0569Level(bad)).toBe(0)
      expect(isR8D0569(bad)).toBe(false)
    }
  })

  it('r8d0569Ids 与表键一致', () => {
    expect(r8d0569Ids()).toEqual(Object.keys(R8D0569))
  })

  it('r8d0569Level / isR8D0569 一致', () => {
    for (const key of Object.keys(R8D0569)) expect(r8d0569Level(key)).toBe(r8d0569Of(key)!.level)
    const hit = Object.keys(R8D0569).find((k) => r8d0569Level(k) >= 4)!
    expect(isR8D0569(hit)).toBe(true)
    expect(isR8D0569('nope')).toBe(false)
  })

  it('r8d0569Line 含文字', () => {
    const key = Object.keys(R8D0569)[0]
    expect(r8d0569Line(key)).toContain(r8d0569Of(key)!.text)
  })
})
