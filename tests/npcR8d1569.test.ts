import { describe, it, expect } from 'vitest'
import { R8D1569, r8d1569Of, r8d1569Line, r8d1569Level, isR8D1569, r8d1569Ids } from '../shared/social/npcR8d1569'

describe('NPC 英勇见', () => {
  it('每人都有英勇见记录', () => {
    for (const key of Object.keys(R8D1569)) {
      const v = r8d1569Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1569Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1569)[0]
    const v = r8d1569Of(key)!
    v.text = '污染'
    expect(r8d1569Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1569Of(bad)).toBeNull()
      expect(r8d1569Line(bad)).toBe('')
      expect(r8d1569Level(bad)).toBe(0)
      expect(isR8D1569(bad)).toBe(false)
    }
  })

  it('r8d1569Ids 与表键一致', () => {
    expect(r8d1569Ids()).toEqual(Object.keys(R8D1569))
  })

  it('r8d1569Level / isR8D1569 一致', () => {
    for (const key of Object.keys(R8D1569)) expect(r8d1569Level(key)).toBe(r8d1569Of(key)!.level)
    const hit = Object.keys(R8D1569).find((k) => r8d1569Level(k) >= 4)!
    expect(isR8D1569(hit)).toBe(true)
    expect(isR8D1569('nope')).toBe(false)
  })

  it('r8d1569Line 含文字', () => {
    const key = Object.keys(R8D1569)[0]
    expect(r8d1569Line(key)).toContain(r8d1569Of(key)!.text)
  })
})
