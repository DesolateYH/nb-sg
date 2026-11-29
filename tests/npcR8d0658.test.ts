import { describe, it, expect } from 'vitest'
import { R8D0658, r8d0658Of, r8d0658Line, r8d0658Level, isR8D0658, r8d0658Ids } from '../shared/social/npcR8d0658'

describe('NPC 善良韵', () => {
  it('每人都有善良韵记录', () => {
    for (const key of Object.keys(R8D0658)) {
      const v = r8d0658Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0658Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0658)[0]
    const v = r8d0658Of(key)!
    v.text = '污染'
    expect(r8d0658Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0658Of(bad)).toBeNull()
      expect(r8d0658Line(bad)).toBe('')
      expect(r8d0658Level(bad)).toBe(0)
      expect(isR8D0658(bad)).toBe(false)
    }
  })

  it('r8d0658Ids 与表键一致', () => {
    expect(r8d0658Ids()).toEqual(Object.keys(R8D0658))
  })

  it('r8d0658Level / isR8D0658 一致', () => {
    for (const key of Object.keys(R8D0658)) expect(r8d0658Level(key)).toBe(r8d0658Of(key)!.level)
    const hit = Object.keys(R8D0658).find((k) => r8d0658Level(k) >= 3)!
    expect(isR8D0658(hit)).toBe(true)
    expect(isR8D0658('nope')).toBe(false)
  })

  it('r8d0658Line 含文字', () => {
    const key = Object.keys(R8D0658)[0]
    expect(r8d0658Line(key)).toContain(r8d0658Of(key)!.text)
  })
})
