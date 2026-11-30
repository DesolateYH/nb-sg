import { describe, it, expect } from 'vitest'
import { R8D1935, r8d1935Of, r8d1935Line, r8d1935Level, isR8D1935, r8d1935Ids } from '../shared/social/npcR8d1935'

describe('NPC 豁达怀', () => {
  it('每人都有豁达怀记录', () => {
    for (const key of Object.keys(R8D1935)) {
      const v = r8d1935Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1935Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1935)[0]
    const v = r8d1935Of(key)!
    v.text = '污染'
    expect(r8d1935Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1935Of(bad)).toBeNull()
      expect(r8d1935Line(bad)).toBe('')
      expect(r8d1935Level(bad)).toBe(0)
      expect(isR8D1935(bad)).toBe(false)
    }
  })

  it('r8d1935Ids 与表键一致', () => {
    expect(r8d1935Ids()).toEqual(Object.keys(R8D1935))
  })

  it('r8d1935Level / isR8D1935 一致', () => {
    for (const key of Object.keys(R8D1935)) expect(r8d1935Level(key)).toBe(r8d1935Of(key)!.level)
    const hit = Object.keys(R8D1935).find((k) => r8d1935Level(k) >= 5)!
    expect(isR8D1935(hit)).toBe(true)
    expect(isR8D1935('nope')).toBe(false)
  })

  it('r8d1935Line 含文字', () => {
    const key = Object.keys(R8D1935)[0]
    expect(r8d1935Line(key)).toContain(r8d1935Of(key)!.text)
  })
})
