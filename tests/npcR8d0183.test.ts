import { describe, it, expect } from 'vitest'
import { R8D0183, r8d0183Of, r8d0183Line, r8d0183Level, isR8D0183, r8d0183Ids } from '../shared/social/npcR8d0183'

describe('NPC 勤俭感', () => {
  it('每人都有勤俭感记录', () => {
    for (const key of Object.keys(R8D0183)) {
      const v = r8d0183Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0183Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0183)[0]
    const v = r8d0183Of(key)!
    v.text = '污染'
    expect(r8d0183Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0183Of(bad)).toBeNull()
      expect(r8d0183Line(bad)).toBe('')
      expect(r8d0183Level(bad)).toBe(0)
      expect(isR8D0183(bad)).toBe(false)
    }
  })

  it('r8d0183Ids 与表键一致', () => {
    expect(r8d0183Ids()).toEqual(Object.keys(R8D0183))
  })

  it('r8d0183Level / isR8D0183 一致', () => {
    for (const key of Object.keys(R8D0183)) expect(r8d0183Level(key)).toBe(r8d0183Of(key)!.level)
    const hit = Object.keys(R8D0183).find((k) => r8d0183Level(k) >= 3)!
    expect(isR8D0183(hit)).toBe(true)
    expect(isR8D0183('nope')).toBe(false)
  })

  it('r8d0183Line 含文字', () => {
    const key = Object.keys(R8D0183)[0]
    expect(r8d0183Line(key)).toContain(r8d0183Of(key)!.text)
  })
})
