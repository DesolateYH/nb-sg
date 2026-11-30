import { describe, it, expect } from 'vitest'
import { R8D1113, r8d1113Of, r8d1113Line, r8d1113Level, isR8D1113, r8d1113Ids } from '../shared/social/npcR8d1113'

describe('NPC 果断情', () => {
  it('每人都有果断情记录', () => {
    for (const key of Object.keys(R8D1113)) {
      const v = r8d1113Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1113Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1113)[0]
    const v = r8d1113Of(key)!
    v.text = '污染'
    expect(r8d1113Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1113Of(bad)).toBeNull()
      expect(r8d1113Line(bad)).toBe('')
      expect(r8d1113Level(bad)).toBe(0)
      expect(isR8D1113(bad)).toBe(false)
    }
  })

  it('r8d1113Ids 与表键一致', () => {
    expect(r8d1113Ids()).toEqual(Object.keys(R8D1113))
  })

  it('r8d1113Level / isR8D1113 一致', () => {
    for (const key of Object.keys(R8D1113)) expect(r8d1113Level(key)).toBe(r8d1113Of(key)!.level)
    const hit = Object.keys(R8D1113).find((k) => r8d1113Level(k) >= 3)!
    expect(isR8D1113(hit)).toBe(true)
    expect(isR8D1113('nope')).toBe(false)
  })

  it('r8d1113Line 含文字', () => {
    const key = Object.keys(R8D1113)[0]
    expect(r8d1113Line(key)).toContain(r8d1113Of(key)!.text)
  })
})
