import { describe, it, expect } from 'vitest'
import { R8D2935, r8d2935Of, r8d2935Line, r8d2935Level, isR8D2935, r8d2935Ids } from '../shared/social/npcR8d2935'

describe('NPC 豁达穆', () => {
  it('每人都有豁达穆记录', () => {
    for (const key of Object.keys(R8D2935)) {
      const v = r8d2935Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2935Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2935)[0]
    const v = r8d2935Of(key)!
    v.text = '污染'
    expect(r8d2935Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2935Of(bad)).toBeNull()
      expect(r8d2935Line(bad)).toBe('')
      expect(r8d2935Level(bad)).toBe(0)
      expect(isR8D2935(bad)).toBe(false)
    }
  })

  it('r8d2935Ids 与表键一致', () => {
    expect(r8d2935Ids()).toEqual(Object.keys(R8D2935))
  })

  it('r8d2935Level / isR8D2935 一致', () => {
    for (const key of Object.keys(R8D2935)) expect(r8d2935Level(key)).toBe(r8d2935Of(key)!.level)
    const hit = Object.keys(R8D2935).find((k) => r8d2935Level(k) >= 5)!
    expect(isR8D2935(hit)).toBe(true)
    expect(isR8D2935('nope')).toBe(false)
  })

  it('r8d2935Line 含文字', () => {
    const key = Object.keys(R8D2935)[0]
    expect(r8d2935Line(key)).toContain(r8d2935Of(key)!.text)
  })
})
