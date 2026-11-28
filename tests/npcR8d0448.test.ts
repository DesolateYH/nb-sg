import { describe, it, expect } from 'vitest'
import { R8D0448, r8d0448Of, r8d0448Line, r8d0448Level, isR8D0448, r8d0448Ids } from '../shared/social/npcR8d0448'

describe('NPC 老练气', () => {
  it('每人都有老练气记录', () => {
    for (const key of Object.keys(R8D0448)) {
      const v = r8d0448Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0448Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0448)[0]
    const v = r8d0448Of(key)!
    v.text = '污染'
    expect(r8d0448Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0448Of(bad)).toBeNull()
      expect(r8d0448Line(bad)).toBe('')
      expect(r8d0448Level(bad)).toBe(0)
      expect(isR8D0448(bad)).toBe(false)
    }
  })

  it('r8d0448Ids 与表键一致', () => {
    expect(r8d0448Ids()).toEqual(Object.keys(R8D0448))
  })

  it('r8d0448Level / isR8D0448 一致', () => {
    for (const key of Object.keys(R8D0448)) expect(r8d0448Level(key)).toBe(r8d0448Of(key)!.level)
    const hit = Object.keys(R8D0448).find((k) => r8d0448Level(k) >= 3)!
    expect(isR8D0448(hit)).toBe(true)
    expect(isR8D0448('nope')).toBe(false)
  })

  it('r8d0448Line 含文字', () => {
    const key = Object.keys(R8D0448)[0]
    expect(r8d0448Line(key)).toContain(r8d0448Of(key)!.text)
  })
})
