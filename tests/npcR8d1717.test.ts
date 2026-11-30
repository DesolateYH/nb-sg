import { describe, it, expect } from 'vitest'
import { R8D1717, r8d1717Of, r8d1717Line, r8d1717Level, isR8D1717, r8d1717Ids } from '../shared/social/npcR8d1717'

describe('NPC 执着品', () => {
  it('每人都有执着品记录', () => {
    for (const key of Object.keys(R8D1717)) {
      const v = r8d1717Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1717Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1717)[0]
    const v = r8d1717Of(key)!
    v.text = '污染'
    expect(r8d1717Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1717Of(bad)).toBeNull()
      expect(r8d1717Line(bad)).toBe('')
      expect(r8d1717Level(bad)).toBe(0)
      expect(isR8D1717(bad)).toBe(false)
    }
  })

  it('r8d1717Ids 与表键一致', () => {
    expect(r8d1717Ids()).toEqual(Object.keys(R8D1717))
  })

  it('r8d1717Level / isR8D1717 一致', () => {
    for (const key of Object.keys(R8D1717)) expect(r8d1717Level(key)).toBe(r8d1717Of(key)!.level)
    const hit = Object.keys(R8D1717).find((k) => r8d1717Level(k) >= 2)!
    expect(isR8D1717(hit)).toBe(true)
    expect(isR8D1717('nope')).toBe(false)
  })

  it('r8d1717Line 含文字', () => {
    const key = Object.keys(R8D1717)[0]
    expect(r8d1717Line(key)).toContain(r8d1717Of(key)!.text)
  })
})
