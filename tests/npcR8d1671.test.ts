import { describe, it, expect } from 'vitest'
import { R8D1671, r8d1671Of, r8d1671Line, r8d1671Level, isR8D1671, r8d1671Ids } from '../shared/social/npcR8d1671'

describe('NPC 大胆识', () => {
  it('每人都有大胆识记录', () => {
    for (const key of Object.keys(R8D1671)) {
      const v = r8d1671Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1671Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1671)[0]
    const v = r8d1671Of(key)!
    v.text = '污染'
    expect(r8d1671Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1671Of(bad)).toBeNull()
      expect(r8d1671Line(bad)).toBe('')
      expect(r8d1671Level(bad)).toBe(0)
      expect(isR8D1671(bad)).toBe(false)
    }
  })

  it('r8d1671Ids 与表键一致', () => {
    expect(r8d1671Ids()).toEqual(Object.keys(R8D1671))
  })

  it('r8d1671Level / isR8D1671 一致', () => {
    for (const key of Object.keys(R8D1671)) expect(r8d1671Level(key)).toBe(r8d1671Of(key)!.level)
    const hit = Object.keys(R8D1671).find((k) => r8d1671Level(k) >= 1)!
    expect(isR8D1671(hit)).toBe(true)
    expect(isR8D1671('nope')).toBe(false)
  })

  it('r8d1671Line 含文字', () => {
    const key = Object.keys(R8D1671)[0]
    expect(r8d1671Line(key)).toContain(r8d1671Of(key)!.text)
  })
})
