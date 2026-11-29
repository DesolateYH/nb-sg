import { describe, it, expect } from 'vitest'
import { R8D0648, r8d0648Of, r8d0648Line, r8d0648Level, isR8D0648, r8d0648Ids } from '../shared/social/npcR8d0648'

describe('NPC 老练韵', () => {
  it('每人都有老练韵记录', () => {
    for (const key of Object.keys(R8D0648)) {
      const v = r8d0648Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0648Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0648)[0]
    const v = r8d0648Of(key)!
    v.text = '污染'
    expect(r8d0648Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0648Of(bad)).toBeNull()
      expect(r8d0648Line(bad)).toBe('')
      expect(r8d0648Level(bad)).toBe(0)
      expect(isR8D0648(bad)).toBe(false)
    }
  })

  it('r8d0648Ids 与表键一致', () => {
    expect(r8d0648Ids()).toEqual(Object.keys(R8D0648))
  })

  it('r8d0648Level / isR8D0648 一致', () => {
    for (const key of Object.keys(R8D0648)) expect(r8d0648Level(key)).toBe(r8d0648Of(key)!.level)
    const hit = Object.keys(R8D0648).find((k) => r8d0648Level(k) >= 3)!
    expect(isR8D0648(hit)).toBe(true)
    expect(isR8D0648('nope')).toBe(false)
  })

  it('r8d0648Line 含文字', () => {
    const key = Object.keys(R8D0648)[0]
    expect(r8d0648Line(key)).toContain(r8d0648Of(key)!.text)
  })
})
