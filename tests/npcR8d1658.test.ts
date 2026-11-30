import { describe, it, expect } from 'vitest'
import { R8D1658, r8d1658Of, r8d1658Line, r8d1658Level, isR8D1658, r8d1658Ids } from '../shared/social/npcR8d1658'

describe('NPC 善良识', () => {
  it('每人都有善良识记录', () => {
    for (const key of Object.keys(R8D1658)) {
      const v = r8d1658Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1658Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1658)[0]
    const v = r8d1658Of(key)!
    v.text = '污染'
    expect(r8d1658Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1658Of(bad)).toBeNull()
      expect(r8d1658Line(bad)).toBe('')
      expect(r8d1658Level(bad)).toBe(0)
      expect(isR8D1658(bad)).toBe(false)
    }
  })

  it('r8d1658Ids 与表键一致', () => {
    expect(r8d1658Ids()).toEqual(Object.keys(R8D1658))
  })

  it('r8d1658Level / isR8D1658 一致', () => {
    for (const key of Object.keys(R8D1658)) expect(r8d1658Level(key)).toBe(r8d1658Of(key)!.level)
    const hit = Object.keys(R8D1658).find((k) => r8d1658Level(k) >= 3)!
    expect(isR8D1658(hit)).toBe(true)
    expect(isR8D1658('nope')).toBe(false)
  })

  it('r8d1658Line 含文字', () => {
    const key = Object.keys(R8D1658)[0]
    expect(r8d1658Line(key)).toContain(r8d1658Of(key)!.text)
  })
})
