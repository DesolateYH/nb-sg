import { describe, it, expect } from 'vitest'
import { R8D1710, r8d1710Of, r8d1710Line, r8d1710Level, isR8D1710, r8d1710Ids } from '../shared/social/npcR8d1710'

describe('NPC 冷静品', () => {
  it('每人都有冷静品记录', () => {
    for (const key of Object.keys(R8D1710)) {
      const v = r8d1710Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1710Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1710)[0]
    const v = r8d1710Of(key)!
    v.text = '污染'
    expect(r8d1710Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1710Of(bad)).toBeNull()
      expect(r8d1710Line(bad)).toBe('')
      expect(r8d1710Level(bad)).toBe(0)
      expect(isR8D1710(bad)).toBe(false)
    }
  })

  it('r8d1710Ids 与表键一致', () => {
    expect(r8d1710Ids()).toEqual(Object.keys(R8D1710))
  })

  it('r8d1710Level / isR8D1710 一致', () => {
    for (const key of Object.keys(R8D1710)) expect(r8d1710Level(key)).toBe(r8d1710Of(key)!.level)
    const hit = Object.keys(R8D1710).find((k) => r8d1710Level(k) >= 5)!
    expect(isR8D1710(hit)).toBe(true)
    expect(isR8D1710('nope')).toBe(false)
  })

  it('r8d1710Line 含文字', () => {
    const key = Object.keys(R8D1710)[0]
    expect(r8d1710Line(key)).toContain(r8d1710Of(key)!.text)
  })
})
