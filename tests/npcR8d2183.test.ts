import { describe, it, expect } from 'vitest'
import { R8D2183, r8d2183Of, r8d2183Line, r8d2183Level, isR8D2183, r8d2183Ids } from '../shared/social/npcR8d2183'

describe('NPC 勤俭姿', () => {
  it('每人都有勤俭姿记录', () => {
    for (const key of Object.keys(R8D2183)) {
      const v = r8d2183Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2183Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2183)[0]
    const v = r8d2183Of(key)!
    v.text = '污染'
    expect(r8d2183Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2183Of(bad)).toBeNull()
      expect(r8d2183Line(bad)).toBe('')
      expect(r8d2183Level(bad)).toBe(0)
      expect(isR8D2183(bad)).toBe(false)
    }
  })

  it('r8d2183Ids 与表键一致', () => {
    expect(r8d2183Ids()).toEqual(Object.keys(R8D2183))
  })

  it('r8d2183Level / isR8D2183 一致', () => {
    for (const key of Object.keys(R8D2183)) expect(r8d2183Level(key)).toBe(r8d2183Of(key)!.level)
    const hit = Object.keys(R8D2183).find((k) => r8d2183Level(k) >= 3)!
    expect(isR8D2183(hit)).toBe(true)
    expect(isR8D2183('nope')).toBe(false)
  })

  it('r8d2183Line 含文字', () => {
    const key = Object.keys(R8D2183)[0]
    expect(r8d2183Line(key)).toContain(r8d2183Of(key)!.text)
  })
})
