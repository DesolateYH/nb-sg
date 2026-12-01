import { describe, it, expect } from 'vitest'
import { R8D2648, r8d2648Of, r8d2648Line, r8d2648Level, isR8D2648, r8d2648Ids } from '../shared/social/npcR8d2648'

describe('NPC 老练韧', () => {
  it('每人都有老练韧记录', () => {
    for (const key of Object.keys(R8D2648)) {
      const v = r8d2648Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2648Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2648)[0]
    const v = r8d2648Of(key)!
    v.text = '污染'
    expect(r8d2648Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2648Of(bad)).toBeNull()
      expect(r8d2648Line(bad)).toBe('')
      expect(r8d2648Level(bad)).toBe(0)
      expect(isR8D2648(bad)).toBe(false)
    }
  })

  it('r8d2648Ids 与表键一致', () => {
    expect(r8d2648Ids()).toEqual(Object.keys(R8D2648))
  })

  it('r8d2648Level / isR8D2648 一致', () => {
    for (const key of Object.keys(R8D2648)) expect(r8d2648Level(key)).toBe(r8d2648Of(key)!.level)
    const hit = Object.keys(R8D2648).find((k) => r8d2648Level(k) >= 3)!
    expect(isR8D2648(hit)).toBe(true)
    expect(isR8D2648('nope')).toBe(false)
  })

  it('r8d2648Line 含文字', () => {
    const key = Object.keys(R8D2648)[0]
    expect(r8d2648Line(key)).toContain(r8d2648Of(key)!.text)
  })
})
