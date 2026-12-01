import { describe, it, expect } from 'vitest'
import { R8D2213, r8d2213Of, r8d2213Line, r8d2213Level, isR8D2213, r8d2213Ids } from '../shared/social/npcR8d2213'

describe('NPC 果断态', () => {
  it('每人都有果断态记录', () => {
    for (const key of Object.keys(R8D2213)) {
      const v = r8d2213Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2213Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2213)[0]
    const v = r8d2213Of(key)!
    v.text = '污染'
    expect(r8d2213Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2213Of(bad)).toBeNull()
      expect(r8d2213Line(bad)).toBe('')
      expect(r8d2213Level(bad)).toBe(0)
      expect(isR8D2213(bad)).toBe(false)
    }
  })

  it('r8d2213Ids 与表键一致', () => {
    expect(r8d2213Ids()).toEqual(Object.keys(R8D2213))
  })

  it('r8d2213Level / isR8D2213 一致', () => {
    for (const key of Object.keys(R8D2213)) expect(r8d2213Level(key)).toBe(r8d2213Of(key)!.level)
    const hit = Object.keys(R8D2213).find((k) => r8d2213Level(k) >= 3)!
    expect(isR8D2213(hit)).toBe(true)
    expect(isR8D2213('nope')).toBe(false)
  })

  it('r8d2213Line 含文字', () => {
    const key = Object.keys(R8D2213)[0]
    expect(r8d2213Line(key)).toContain(r8d2213Of(key)!.text)
  })
})
