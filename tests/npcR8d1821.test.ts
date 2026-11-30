import { describe, it, expect } from 'vitest'
import { R8D1821, r8d1821Of, r8d1821Line, r8d1821Level, isR8D1821, r8d1821Ids } from '../shared/social/npcR8d1821'

describe('NPC 认真格', () => {
  it('每人都有认真格记录', () => {
    for (const key of Object.keys(R8D1821)) {
      const v = r8d1821Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1821Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1821)[0]
    const v = r8d1821Of(key)!
    v.text = '污染'
    expect(r8d1821Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1821Of(bad)).toBeNull()
      expect(r8d1821Line(bad)).toBe('')
      expect(r8d1821Level(bad)).toBe(0)
      expect(isR8D1821(bad)).toBe(false)
    }
  })

  it('r8d1821Ids 与表键一致', () => {
    expect(r8d1821Ids()).toEqual(Object.keys(R8D1821))
  })

  it('r8d1821Level / isR8D1821 一致', () => {
    for (const key of Object.keys(R8D1821)) expect(r8d1821Level(key)).toBe(r8d1821Of(key)!.level)
    const hit = Object.keys(R8D1821).find((k) => r8d1821Level(k) >= 1)!
    expect(isR8D1821(hit)).toBe(true)
    expect(isR8D1821('nope')).toBe(false)
  })

  it('r8d1821Line 含文字', () => {
    const key = Object.keys(R8D1821)[0]
    expect(r8d1821Line(key)).toContain(r8d1821Of(key)!.text)
  })
})
