import { describe, it, expect } from 'vitest'
import { R8D1814, r8d1814Of, r8d1814Line, r8d1814Level, isR8D1814, r8d1814Ids } from '../shared/social/npcR8d1814'

describe('NPC 决绝格', () => {
  it('每人都有决绝格记录', () => {
    for (const key of Object.keys(R8D1814)) {
      const v = r8d1814Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1814Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1814)[0]
    const v = r8d1814Of(key)!
    v.text = '污染'
    expect(r8d1814Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1814Of(bad)).toBeNull()
      expect(r8d1814Line(bad)).toBe('')
      expect(r8d1814Level(bad)).toBe(0)
      expect(isR8D1814(bad)).toBe(false)
    }
  })

  it('r8d1814Ids 与表键一致', () => {
    expect(r8d1814Ids()).toEqual(Object.keys(R8D1814))
  })

  it('r8d1814Level / isR8D1814 一致', () => {
    for (const key of Object.keys(R8D1814)) expect(r8d1814Level(key)).toBe(r8d1814Of(key)!.level)
    const hit = Object.keys(R8D1814).find((k) => r8d1814Level(k) >= 4)!
    expect(isR8D1814(hit)).toBe(true)
    expect(isR8D1814('nope')).toBe(false)
  })

  it('r8d1814Line 含文字', () => {
    const key = Object.keys(R8D1814)[0]
    expect(r8d1814Line(key)).toContain(r8d1814Of(key)!.text)
  })
})
