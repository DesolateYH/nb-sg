import { describe, it, expect } from 'vitest'
import { R8D1568, r8d1568Of, r8d1568Line, r8d1568Level, isR8D1568, r8d1568Ids } from '../shared/social/npcR8d1568'

describe('NPC 勇猛见', () => {
  it('每人都有勇猛见记录', () => {
    for (const key of Object.keys(R8D1568)) {
      const v = r8d1568Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1568Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1568)[0]
    const v = r8d1568Of(key)!
    v.text = '污染'
    expect(r8d1568Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1568Of(bad)).toBeNull()
      expect(r8d1568Line(bad)).toBe('')
      expect(r8d1568Level(bad)).toBe(0)
      expect(isR8D1568(bad)).toBe(false)
    }
  })

  it('r8d1568Ids 与表键一致', () => {
    expect(r8d1568Ids()).toEqual(Object.keys(R8D1568))
  })

  it('r8d1568Level / isR8D1568 一致', () => {
    for (const key of Object.keys(R8D1568)) expect(r8d1568Level(key)).toBe(r8d1568Of(key)!.level)
    const hit = Object.keys(R8D1568).find((k) => r8d1568Level(k) >= 3)!
    expect(isR8D1568(hit)).toBe(true)
    expect(isR8D1568('nope')).toBe(false)
  })

  it('r8d1568Line 含文字', () => {
    const key = Object.keys(R8D1568)[0]
    expect(r8d1568Line(key)).toContain(r8d1568Of(key)!.text)
  })
})
