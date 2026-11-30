import { describe, it, expect } from 'vitest'
import { R8D1380, r8d1380Of, r8d1380Line, r8d1380Level, isR8D1380, r8d1380Ids } from '../shared/social/npcR8d1380'

describe('NPC 温柔念', () => {
  it('每人都有温柔念记录', () => {
    for (const key of Object.keys(R8D1380)) {
      const v = r8d1380Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1380Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1380)[0]
    const v = r8d1380Of(key)!
    v.text = '污染'
    expect(r8d1380Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1380Of(bad)).toBeNull()
      expect(r8d1380Line(bad)).toBe('')
      expect(r8d1380Level(bad)).toBe(0)
      expect(isR8D1380(bad)).toBe(false)
    }
  })

  it('r8d1380Ids 与表键一致', () => {
    expect(r8d1380Ids()).toEqual(Object.keys(R8D1380))
  })

  it('r8d1380Level / isR8D1380 一致', () => {
    for (const key of Object.keys(R8D1380)) expect(r8d1380Level(key)).toBe(r8d1380Of(key)!.level)
    const hit = Object.keys(R8D1380).find((k) => r8d1380Level(k) >= 5)!
    expect(isR8D1380(hit)).toBe(true)
    expect(isR8D1380('nope')).toBe(false)
  })

  it('r8d1380Line 含文字', () => {
    const key = Object.keys(R8D1380)[0]
    expect(r8d1380Line(key)).toContain(r8d1380Of(key)!.text)
  })
})
