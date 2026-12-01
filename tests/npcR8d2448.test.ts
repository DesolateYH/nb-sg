import { describe, it, expect } from 'vitest'
import { R8D2448, r8d2448Of, r8d2448Line, r8d2448Level, isR8D2448, r8d2448Ids } from '../shared/social/npcR8d2448'

describe('NPC 老练魄', () => {
  it('每人都有老练魄记录', () => {
    for (const key of Object.keys(R8D2448)) {
      const v = r8d2448Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2448Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2448)[0]
    const v = r8d2448Of(key)!
    v.text = '污染'
    expect(r8d2448Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2448Of(bad)).toBeNull()
      expect(r8d2448Line(bad)).toBe('')
      expect(r8d2448Level(bad)).toBe(0)
      expect(isR8D2448(bad)).toBe(false)
    }
  })

  it('r8d2448Ids 与表键一致', () => {
    expect(r8d2448Ids()).toEqual(Object.keys(R8D2448))
  })

  it('r8d2448Level / isR8D2448 一致', () => {
    for (const key of Object.keys(R8D2448)) expect(r8d2448Level(key)).toBe(r8d2448Of(key)!.level)
    const hit = Object.keys(R8D2448).find((k) => r8d2448Level(k) >= 3)!
    expect(isR8D2448(hit)).toBe(true)
    expect(isR8D2448('nope')).toBe(false)
  })

  it('r8d2448Line 含文字', () => {
    const key = Object.keys(R8D2448)[0]
    expect(r8d2448Line(key)).toContain(r8d2448Of(key)!.text)
  })
})
