import { describe, it, expect } from 'vitest'
import { R8D0213, r8d0213Of, r8d0213Line, r8d0213Level, isR8D0213, r8d0213Ids } from '../shared/social/npcR8d0213'

describe('NPC 果断性', () => {
  it('每人都有果断性记录', () => {
    for (const key of Object.keys(R8D0213)) {
      const v = r8d0213Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0213Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0213)[0]
    const v = r8d0213Of(key)!
    v.text = '污染'
    expect(r8d0213Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0213Of(bad)).toBeNull()
      expect(r8d0213Line(bad)).toBe('')
      expect(r8d0213Level(bad)).toBe(0)
      expect(isR8D0213(bad)).toBe(false)
    }
  })

  it('r8d0213Ids 与表键一致', () => {
    expect(r8d0213Ids()).toEqual(Object.keys(R8D0213))
  })

  it('r8d0213Level / isR8D0213 一致', () => {
    for (const key of Object.keys(R8D0213)) expect(r8d0213Level(key)).toBe(r8d0213Of(key)!.level)
    const hit = Object.keys(R8D0213).find((k) => r8d0213Level(k) >= 3)!
    expect(isR8D0213(hit)).toBe(true)
    expect(isR8D0213('nope')).toBe(false)
  })

  it('r8d0213Line 含文字', () => {
    const key = Object.keys(R8D0213)[0]
    expect(r8d0213Line(key)).toContain(r8d0213Of(key)!.text)
  })
})
