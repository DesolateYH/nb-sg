import { describe, it, expect } from 'vitest'
import { R8D1521, r8d1521Of, r8d1521Line, r8d1521Level, isR8D1521, r8d1521Ids } from '../shared/social/npcR8d1521'

describe('NPC 认真见', () => {
  it('每人都有认真见记录', () => {
    for (const key of Object.keys(R8D1521)) {
      const v = r8d1521Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1521Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1521)[0]
    const v = r8d1521Of(key)!
    v.text = '污染'
    expect(r8d1521Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1521Of(bad)).toBeNull()
      expect(r8d1521Line(bad)).toBe('')
      expect(r8d1521Level(bad)).toBe(0)
      expect(isR8D1521(bad)).toBe(false)
    }
  })

  it('r8d1521Ids 与表键一致', () => {
    expect(r8d1521Ids()).toEqual(Object.keys(R8D1521))
  })

  it('r8d1521Level / isR8D1521 一致', () => {
    for (const key of Object.keys(R8D1521)) expect(r8d1521Level(key)).toBe(r8d1521Of(key)!.level)
    const hit = Object.keys(R8D1521).find((k) => r8d1521Level(k) >= 1)!
    expect(isR8D1521(hit)).toBe(true)
    expect(isR8D1521('nope')).toBe(false)
  })

  it('r8d1521Line 含文字', () => {
    const key = Object.keys(R8D1521)[0]
    expect(r8d1521Line(key)).toContain(r8d1521Of(key)!.text)
  })
})
