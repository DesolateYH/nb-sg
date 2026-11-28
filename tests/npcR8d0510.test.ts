import { describe, it, expect } from 'vitest'
import { R8D0510, r8d0510Of, r8d0510Line, r8d0510Level, isR8D0510, r8d0510Ids } from '../shared/social/npcR8d0510'

describe('NPC 冷静神', () => {
  it('每人都有冷静神记录', () => {
    for (const key of Object.keys(R8D0510)) {
      const v = r8d0510Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0510Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0510)[0]
    const v = r8d0510Of(key)!
    v.text = '污染'
    expect(r8d0510Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0510Of(bad)).toBeNull()
      expect(r8d0510Line(bad)).toBe('')
      expect(r8d0510Level(bad)).toBe(0)
      expect(isR8D0510(bad)).toBe(false)
    }
  })

  it('r8d0510Ids 与表键一致', () => {
    expect(r8d0510Ids()).toEqual(Object.keys(R8D0510))
  })

  it('r8d0510Level / isR8D0510 一致', () => {
    for (const key of Object.keys(R8D0510)) expect(r8d0510Level(key)).toBe(r8d0510Of(key)!.level)
    const hit = Object.keys(R8D0510).find((k) => r8d0510Level(k) >= 5)!
    expect(isR8D0510(hit)).toBe(true)
    expect(isR8D0510('nope')).toBe(false)
  })

  it('r8d0510Line 含文字', () => {
    const key = Object.keys(R8D0510)[0]
    expect(r8d0510Line(key)).toContain(r8d0510Of(key)!.text)
  })
})
