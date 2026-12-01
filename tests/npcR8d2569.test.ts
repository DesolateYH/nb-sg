import { describe, it, expect } from 'vitest'
import { R8D2569, r8d2569Of, r8d2569Line, r8d2569Level, isR8D2569, r8d2569Ids } from '../shared/social/npcR8d2569'

describe('NPC 英勇锐', () => {
  it('每人都有英勇锐记录', () => {
    for (const key of Object.keys(R8D2569)) {
      const v = r8d2569Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2569Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2569)[0]
    const v = r8d2569Of(key)!
    v.text = '污染'
    expect(r8d2569Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2569Of(bad)).toBeNull()
      expect(r8d2569Line(bad)).toBe('')
      expect(r8d2569Level(bad)).toBe(0)
      expect(isR8D2569(bad)).toBe(false)
    }
  })

  it('r8d2569Ids 与表键一致', () => {
    expect(r8d2569Ids()).toEqual(Object.keys(R8D2569))
  })

  it('r8d2569Level / isR8D2569 一致', () => {
    for (const key of Object.keys(R8D2569)) expect(r8d2569Level(key)).toBe(r8d2569Of(key)!.level)
    const hit = Object.keys(R8D2569).find((k) => r8d2569Level(k) >= 4)!
    expect(isR8D2569(hit)).toBe(true)
    expect(isR8D2569('nope')).toBe(false)
  })

  it('r8d2569Line 含文字', () => {
    const key = Object.keys(R8D2569)[0]
    expect(r8d2569Line(key)).toContain(r8d2569Of(key)!.text)
  })
})
