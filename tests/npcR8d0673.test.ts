import { describe, it, expect } from 'vitest'
import { R8D0673, r8d0673Of, r8d0673Line, r8d0673Level, isR8D0673, r8d0673Ids } from '../shared/social/npcR8d0673'

describe('NPC 豪迈韵', () => {
  it('每人都有豪迈韵记录', () => {
    for (const key of Object.keys(R8D0673)) {
      const v = r8d0673Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0673Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0673)[0]
    const v = r8d0673Of(key)!
    v.text = '污染'
    expect(r8d0673Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0673Of(bad)).toBeNull()
      expect(r8d0673Line(bad)).toBe('')
      expect(r8d0673Level(bad)).toBe(0)
      expect(isR8D0673(bad)).toBe(false)
    }
  })

  it('r8d0673Ids 与表键一致', () => {
    expect(r8d0673Ids()).toEqual(Object.keys(R8D0673))
  })

  it('r8d0673Level / isR8D0673 一致', () => {
    for (const key of Object.keys(R8D0673)) expect(r8d0673Level(key)).toBe(r8d0673Of(key)!.level)
    const hit = Object.keys(R8D0673).find((k) => r8d0673Level(k) >= 3)!
    expect(isR8D0673(hit)).toBe(true)
    expect(isR8D0673('nope')).toBe(false)
  })

  it('r8d0673Line 含文字', () => {
    const key = Object.keys(R8D0673)[0]
    expect(r8d0673Line(key)).toContain(r8d0673Of(key)!.text)
  })
})
