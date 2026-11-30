import { describe, it, expect } from 'vitest'
import { R8D1413, r8d1413Of, r8d1413Line, r8d1413Level, isR8D1413, r8d1413Ids } from '../shared/social/npcR8d1413'

describe('NPC 果断思', () => {
  it('每人都有果断思记录', () => {
    for (const key of Object.keys(R8D1413)) {
      const v = r8d1413Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1413Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1413)[0]
    const v = r8d1413Of(key)!
    v.text = '污染'
    expect(r8d1413Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1413Of(bad)).toBeNull()
      expect(r8d1413Line(bad)).toBe('')
      expect(r8d1413Level(bad)).toBe(0)
      expect(isR8D1413(bad)).toBe(false)
    }
  })

  it('r8d1413Ids 与表键一致', () => {
    expect(r8d1413Ids()).toEqual(Object.keys(R8D1413))
  })

  it('r8d1413Level / isR8D1413 一致', () => {
    for (const key of Object.keys(R8D1413)) expect(r8d1413Level(key)).toBe(r8d1413Of(key)!.level)
    const hit = Object.keys(R8D1413).find((k) => r8d1413Level(k) >= 3)!
    expect(isR8D1413(hit)).toBe(true)
    expect(isR8D1413('nope')).toBe(false)
  })

  it('r8d1413Line 含文字', () => {
    const key = Object.keys(R8D1413)[0]
    expect(r8d1413Line(key)).toContain(r8d1413Of(key)!.text)
  })
})
