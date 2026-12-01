import { describe, it, expect } from 'vitest'
import { R8D2413, r8d2413Of, r8d2413Line, r8d2413Level, isR8D2413, r8d2413Ids } from '../shared/social/npcR8d2413'

describe('NPC 果断魄', () => {
  it('每人都有果断魄记录', () => {
    for (const key of Object.keys(R8D2413)) {
      const v = r8d2413Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2413Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2413)[0]
    const v = r8d2413Of(key)!
    v.text = '污染'
    expect(r8d2413Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2413Of(bad)).toBeNull()
      expect(r8d2413Line(bad)).toBe('')
      expect(r8d2413Level(bad)).toBe(0)
      expect(isR8D2413(bad)).toBe(false)
    }
  })

  it('r8d2413Ids 与表键一致', () => {
    expect(r8d2413Ids()).toEqual(Object.keys(R8D2413))
  })

  it('r8d2413Level / isR8D2413 一致', () => {
    for (const key of Object.keys(R8D2413)) expect(r8d2413Level(key)).toBe(r8d2413Of(key)!.level)
    const hit = Object.keys(R8D2413).find((k) => r8d2413Level(k) >= 3)!
    expect(isR8D2413(hit)).toBe(true)
    expect(isR8D2413('nope')).toBe(false)
  })

  it('r8d2413Line 含文字', () => {
    const key = Object.keys(R8D2413)[0]
    expect(r8d2413Line(key)).toContain(r8d2413Of(key)!.text)
  })
})
