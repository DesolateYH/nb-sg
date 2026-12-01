import { describe, it, expect } from 'vitest'
import { R8D2671, r8d2671Of, r8d2671Line, r8d2671Level, isR8D2671, r8d2671Ids } from '../shared/social/npcR8d2671'

describe('NPC 大胆韧', () => {
  it('每人都有大胆韧记录', () => {
    for (const key of Object.keys(R8D2671)) {
      const v = r8d2671Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2671Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2671)[0]
    const v = r8d2671Of(key)!
    v.text = '污染'
    expect(r8d2671Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2671Of(bad)).toBeNull()
      expect(r8d2671Line(bad)).toBe('')
      expect(r8d2671Level(bad)).toBe(0)
      expect(isR8D2671(bad)).toBe(false)
    }
  })

  it('r8d2671Ids 与表键一致', () => {
    expect(r8d2671Ids()).toEqual(Object.keys(R8D2671))
  })

  it('r8d2671Level / isR8D2671 一致', () => {
    for (const key of Object.keys(R8D2671)) expect(r8d2671Level(key)).toBe(r8d2671Of(key)!.level)
    const hit = Object.keys(R8D2671).find((k) => r8d2671Level(k) >= 1)!
    expect(isR8D2671(hit)).toBe(true)
    expect(isR8D2671('nope')).toBe(false)
  })

  it('r8d2671Line 含文字', () => {
    const key = Object.keys(R8D2671)[0]
    expect(r8d2671Line(key)).toContain(r8d2671Of(key)!.text)
  })
})
