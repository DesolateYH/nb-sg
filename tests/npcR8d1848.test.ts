import { describe, it, expect } from 'vitest'
import { R8D1848, r8d1848Of, r8d1848Line, r8d1848Level, isR8D1848, r8d1848Ids } from '../shared/social/npcR8d1848'

describe('NPC 老练格', () => {
  it('每人都有老练格记录', () => {
    for (const key of Object.keys(R8D1848)) {
      const v = r8d1848Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1848Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1848)[0]
    const v = r8d1848Of(key)!
    v.text = '污染'
    expect(r8d1848Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1848Of(bad)).toBeNull()
      expect(r8d1848Line(bad)).toBe('')
      expect(r8d1848Level(bad)).toBe(0)
      expect(isR8D1848(bad)).toBe(false)
    }
  })

  it('r8d1848Ids 与表键一致', () => {
    expect(r8d1848Ids()).toEqual(Object.keys(R8D1848))
  })

  it('r8d1848Level / isR8D1848 一致', () => {
    for (const key of Object.keys(R8D1848)) expect(r8d1848Level(key)).toBe(r8d1848Of(key)!.level)
    const hit = Object.keys(R8D1848).find((k) => r8d1848Level(k) >= 3)!
    expect(isR8D1848(hit)).toBe(true)
    expect(isR8D1848('nope')).toBe(false)
  })

  it('r8d1848Line 含文字', () => {
    const key = Object.keys(R8D1848)[0]
    expect(r8d1848Line(key)).toContain(r8d1848Of(key)!.text)
  })
})
