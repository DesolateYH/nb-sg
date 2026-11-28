import { describe, it, expect } from 'vitest'
import { R8D0212, r8d0212Of, r8d0212Line, r8d0212Level, isR8D0212, r8d0212Ids } from '../shared/social/npcR8d0212'

describe('NPC 镇定性', () => {
  it('每人都有镇定性记录', () => {
    for (const key of Object.keys(R8D0212)) {
      const v = r8d0212Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0212Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0212)[0]
    const v = r8d0212Of(key)!
    v.text = '污染'
    expect(r8d0212Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0212Of(bad)).toBeNull()
      expect(r8d0212Line(bad)).toBe('')
      expect(r8d0212Level(bad)).toBe(0)
      expect(isR8D0212(bad)).toBe(false)
    }
  })

  it('r8d0212Ids 与表键一致', () => {
    expect(r8d0212Ids()).toEqual(Object.keys(R8D0212))
  })

  it('r8d0212Level / isR8D0212 一致', () => {
    for (const key of Object.keys(R8D0212)) expect(r8d0212Level(key)).toBe(r8d0212Of(key)!.level)
    const hit = Object.keys(R8D0212).find((k) => r8d0212Level(k) >= 2)!
    expect(isR8D0212(hit)).toBe(true)
    expect(isR8D0212('nope')).toBe(false)
  })

  it('r8d0212Line 含文字', () => {
    const key = Object.keys(R8D0212)[0]
    expect(r8d0212Line(key)).toContain(r8d0212Of(key)!.text)
  })
})
