import { describe, it, expect } from 'vitest'
import { R8D2746, r8d2746Of, r8d2746Line, r8d2746Level, isR8D2746, r8d2746Ids } from '../shared/social/npcR8d2746'

describe('NPC 机警朗', () => {
  it('每人都有机警朗记录', () => {
    for (const key of Object.keys(R8D2746)) {
      const v = r8d2746Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2746Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2746)[0]
    const v = r8d2746Of(key)!
    v.text = '污染'
    expect(r8d2746Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2746Of(bad)).toBeNull()
      expect(r8d2746Line(bad)).toBe('')
      expect(r8d2746Level(bad)).toBe(0)
      expect(isR8D2746(bad)).toBe(false)
    }
  })

  it('r8d2746Ids 与表键一致', () => {
    expect(r8d2746Ids()).toEqual(Object.keys(R8D2746))
  })

  it('r8d2746Level / isR8D2746 一致', () => {
    for (const key of Object.keys(R8D2746)) expect(r8d2746Level(key)).toBe(r8d2746Of(key)!.level)
    const hit = Object.keys(R8D2746).find((k) => r8d2746Level(k) >= 1)!
    expect(isR8D2746(hit)).toBe(true)
    expect(isR8D2746('nope')).toBe(false)
  })

  it('r8d2746Line 含文字', () => {
    const key = Object.keys(R8D2746)[0]
    expect(r8d2746Line(key)).toContain(r8d2746Of(key)!.text)
  })
})
