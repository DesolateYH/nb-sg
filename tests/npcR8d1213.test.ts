import { describe, it, expect } from 'vitest'
import { R8D1213, r8d1213Of, r8d1213Line, r8d1213Level, isR8D1213, r8d1213Ids } from '../shared/social/npcR8d1213'

describe('NPC 果断意', () => {
  it('每人都有果断意记录', () => {
    for (const key of Object.keys(R8D1213)) {
      const v = r8d1213Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1213Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1213)[0]
    const v = r8d1213Of(key)!
    v.text = '污染'
    expect(r8d1213Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1213Of(bad)).toBeNull()
      expect(r8d1213Line(bad)).toBe('')
      expect(r8d1213Level(bad)).toBe(0)
      expect(isR8D1213(bad)).toBe(false)
    }
  })

  it('r8d1213Ids 与表键一致', () => {
    expect(r8d1213Ids()).toEqual(Object.keys(R8D1213))
  })

  it('r8d1213Level / isR8D1213 一致', () => {
    for (const key of Object.keys(R8D1213)) expect(r8d1213Level(key)).toBe(r8d1213Of(key)!.level)
    const hit = Object.keys(R8D1213).find((k) => r8d1213Level(k) >= 3)!
    expect(isR8D1213(hit)).toBe(true)
    expect(isR8D1213('nope')).toBe(false)
  })

  it('r8d1213Line 含文字', () => {
    const key = Object.keys(R8D1213)[0]
    expect(r8d1213Line(key)).toContain(r8d1213Of(key)!.text)
  })
})
