import { describe, it, expect } from 'vitest'
import { R8D1363, r8d1363Of, r8d1363Line, r8d1363Level, isR8D1363, r8d1363Ids } from '../shared/social/npcR8d1363'

describe('NPC 风趣念', () => {
  it('每人都有风趣念记录', () => {
    for (const key of Object.keys(R8D1363)) {
      const v = r8d1363Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1363Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1363)[0]
    const v = r8d1363Of(key)!
    v.text = '污染'
    expect(r8d1363Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1363Of(bad)).toBeNull()
      expect(r8d1363Line(bad)).toBe('')
      expect(r8d1363Level(bad)).toBe(0)
      expect(isR8D1363(bad)).toBe(false)
    }
  })

  it('r8d1363Ids 与表键一致', () => {
    expect(r8d1363Ids()).toEqual(Object.keys(R8D1363))
  })

  it('r8d1363Level / isR8D1363 一致', () => {
    for (const key of Object.keys(R8D1363)) expect(r8d1363Level(key)).toBe(r8d1363Of(key)!.level)
    const hit = Object.keys(R8D1363).find((k) => r8d1363Level(k) >= 3)!
    expect(isR8D1363(hit)).toBe(true)
    expect(isR8D1363('nope')).toBe(false)
  })

  it('r8d1363Line 含文字', () => {
    const key = Object.keys(R8D1363)[0]
    expect(r8d1363Line(key)).toContain(r8d1363Of(key)!.text)
  })
})
