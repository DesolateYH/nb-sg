import { describe, it, expect } from 'vitest'
import { R8D1434, r8d1434Of, r8d1434Line, r8d1434Level, isR8D1434, r8d1434Ids } from '../shared/social/npcR8d1434'

describe('NPC 乐观思', () => {
  it('每人都有乐观思记录', () => {
    for (const key of Object.keys(R8D1434)) {
      const v = r8d1434Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1434Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1434)[0]
    const v = r8d1434Of(key)!
    v.text = '污染'
    expect(r8d1434Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1434Of(bad)).toBeNull()
      expect(r8d1434Line(bad)).toBe('')
      expect(r8d1434Level(bad)).toBe(0)
      expect(isR8D1434(bad)).toBe(false)
    }
  })

  it('r8d1434Ids 与表键一致', () => {
    expect(r8d1434Ids()).toEqual(Object.keys(R8D1434))
  })

  it('r8d1434Level / isR8D1434 一致', () => {
    for (const key of Object.keys(R8D1434)) expect(r8d1434Level(key)).toBe(r8d1434Of(key)!.level)
    const hit = Object.keys(R8D1434).find((k) => r8d1434Level(k) >= 4)!
    expect(isR8D1434(hit)).toBe(true)
    expect(isR8D1434('nope')).toBe(false)
  })

  it('r8d1434Line 含文字', () => {
    const key = Object.keys(R8D1434)[0]
    expect(r8d1434Line(key)).toContain(r8d1434Of(key)!.text)
  })
})
