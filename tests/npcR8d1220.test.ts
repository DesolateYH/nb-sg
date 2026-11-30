import { describe, it, expect } from 'vitest'
import { R8D1220, r8d1220Of, r8d1220Line, r8d1220Level, isR8D1220, r8d1220Ids } from '../shared/social/npcR8d1220'

describe('NPC 刻苦意', () => {
  it('每人都有刻苦意记录', () => {
    for (const key of Object.keys(R8D1220)) {
      const v = r8d1220Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1220Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1220)[0]
    const v = r8d1220Of(key)!
    v.text = '污染'
    expect(r8d1220Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1220Of(bad)).toBeNull()
      expect(r8d1220Line(bad)).toBe('')
      expect(r8d1220Level(bad)).toBe(0)
      expect(isR8D1220(bad)).toBe(false)
    }
  })

  it('r8d1220Ids 与表键一致', () => {
    expect(r8d1220Ids()).toEqual(Object.keys(R8D1220))
  })

  it('r8d1220Level / isR8D1220 一致', () => {
    for (const key of Object.keys(R8D1220)) expect(r8d1220Level(key)).toBe(r8d1220Of(key)!.level)
    const hit = Object.keys(R8D1220).find((k) => r8d1220Level(k) >= 5)!
    expect(isR8D1220(hit)).toBe(true)
    expect(isR8D1220('nope')).toBe(false)
  })

  it('r8d1220Line 含文字', () => {
    const key = Object.keys(R8D1220)[0]
    expect(r8d1220Line(key)).toContain(r8d1220Of(key)!.text)
  })
})
