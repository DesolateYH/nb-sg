import { describe, it, expect } from 'vitest'
import { R8D0935, r8d0935Of, r8d0935Line, r8d0935Level, isR8D0935, r8d0935Ids } from '../shared/social/npcR8d0935'

describe('NPC 豁达锋', () => {
  it('每人都有豁达锋记录', () => {
    for (const key of Object.keys(R8D0935)) {
      const v = r8d0935Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0935Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0935)[0]
    const v = r8d0935Of(key)!
    v.text = '污染'
    expect(r8d0935Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0935Of(bad)).toBeNull()
      expect(r8d0935Line(bad)).toBe('')
      expect(r8d0935Level(bad)).toBe(0)
      expect(isR8D0935(bad)).toBe(false)
    }
  })

  it('r8d0935Ids 与表键一致', () => {
    expect(r8d0935Ids()).toEqual(Object.keys(R8D0935))
  })

  it('r8d0935Level / isR8D0935 一致', () => {
    for (const key of Object.keys(R8D0935)) expect(r8d0935Level(key)).toBe(r8d0935Of(key)!.level)
    const hit = Object.keys(R8D0935).find((k) => r8d0935Level(k) >= 5)!
    expect(isR8D0935(hit)).toBe(true)
    expect(isR8D0935('nope')).toBe(false)
  })

  it('r8d0935Line 含文字', () => {
    const key = Object.keys(R8D0935)[0]
    expect(r8d0935Line(key)).toContain(r8d0935Of(key)!.text)
  })
})
