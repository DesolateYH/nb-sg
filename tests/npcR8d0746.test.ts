import { describe, it, expect } from 'vitest'
import { R8D0746, r8d0746Of, r8d0746Line, r8d0746Level, isR8D0746, r8d0746Ids } from '../shared/social/npcR8d0746'

describe('NPC 机警骨', () => {
  it('每人都有机警骨记录', () => {
    for (const key of Object.keys(R8D0746)) {
      const v = r8d0746Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0746Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0746)[0]
    const v = r8d0746Of(key)!
    v.text = '污染'
    expect(r8d0746Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0746Of(bad)).toBeNull()
      expect(r8d0746Line(bad)).toBe('')
      expect(r8d0746Level(bad)).toBe(0)
      expect(isR8D0746(bad)).toBe(false)
    }
  })

  it('r8d0746Ids 与表键一致', () => {
    expect(r8d0746Ids()).toEqual(Object.keys(R8D0746))
  })

  it('r8d0746Level / isR8D0746 一致', () => {
    for (const key of Object.keys(R8D0746)) expect(r8d0746Level(key)).toBe(r8d0746Of(key)!.level)
    const hit = Object.keys(R8D0746).find((k) => r8d0746Level(k) >= 1)!
    expect(isR8D0746(hit)).toBe(true)
    expect(isR8D0746('nope')).toBe(false)
  })

  it('r8d0746Line 含文字', () => {
    const key = Object.keys(R8D0746)[0]
    expect(r8d0746Line(key)).toContain(r8d0746Of(key)!.text)
  })
})
