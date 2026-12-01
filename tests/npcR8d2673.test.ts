import { describe, it, expect } from 'vitest'
import { R8D2673, r8d2673Of, r8d2673Line, r8d2673Level, isR8D2673, r8d2673Ids } from '../shared/social/npcR8d2673'

describe('NPC 豪迈韧', () => {
  it('每人都有豪迈韧记录', () => {
    for (const key of Object.keys(R8D2673)) {
      const v = r8d2673Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2673Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2673)[0]
    const v = r8d2673Of(key)!
    v.text = '污染'
    expect(r8d2673Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2673Of(bad)).toBeNull()
      expect(r8d2673Line(bad)).toBe('')
      expect(r8d2673Level(bad)).toBe(0)
      expect(isR8D2673(bad)).toBe(false)
    }
  })

  it('r8d2673Ids 与表键一致', () => {
    expect(r8d2673Ids()).toEqual(Object.keys(R8D2673))
  })

  it('r8d2673Level / isR8D2673 一致', () => {
    for (const key of Object.keys(R8D2673)) expect(r8d2673Level(key)).toBe(r8d2673Of(key)!.level)
    const hit = Object.keys(R8D2673).find((k) => r8d2673Level(k) >= 3)!
    expect(isR8D2673(hit)).toBe(true)
    expect(isR8D2673('nope')).toBe(false)
  })

  it('r8d2673Line 含文字', () => {
    const key = Object.keys(R8D2673)[0]
    expect(r8d2673Line(key)).toContain(r8d2673Of(key)!.text)
  })
})
