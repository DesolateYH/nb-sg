import { describe, it, expect } from 'vitest'
import { R8D2568, r8d2568Of, r8d2568Line, r8d2568Level, isR8D2568, r8d2568Ids } from '../shared/social/npcR8d2568'

describe('NPC 勇猛锐', () => {
  it('每人都有勇猛锐记录', () => {
    for (const key of Object.keys(R8D2568)) {
      const v = r8d2568Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2568Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2568)[0]
    const v = r8d2568Of(key)!
    v.text = '污染'
    expect(r8d2568Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2568Of(bad)).toBeNull()
      expect(r8d2568Line(bad)).toBe('')
      expect(r8d2568Level(bad)).toBe(0)
      expect(isR8D2568(bad)).toBe(false)
    }
  })

  it('r8d2568Ids 与表键一致', () => {
    expect(r8d2568Ids()).toEqual(Object.keys(R8D2568))
  })

  it('r8d2568Level / isR8D2568 一致', () => {
    for (const key of Object.keys(R8D2568)) expect(r8d2568Level(key)).toBe(r8d2568Of(key)!.level)
    const hit = Object.keys(R8D2568).find((k) => r8d2568Level(k) >= 3)!
    expect(isR8D2568(hit)).toBe(true)
    expect(isR8D2568('nope')).toBe(false)
  })

  it('r8d2568Line 含文字', () => {
    const key = Object.keys(R8D2568)[0]
    expect(r8d2568Line(key)).toContain(r8d2568Of(key)!.text)
  })
})
