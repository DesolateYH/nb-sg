import { describe, it, expect } from 'vitest'
import { R8D1796, r8d1796Of, r8d1796Line, r8d1796Level, isR8D1796, r8d1796Ids } from '../shared/social/npcR8d1796'

describe('NPC 专心品', () => {
  it('每人都有专心品记录', () => {
    for (const key of Object.keys(R8D1796)) {
      const v = r8d1796Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1796Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1796)[0]
    const v = r8d1796Of(key)!
    v.text = '污染'
    expect(r8d1796Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1796Of(bad)).toBeNull()
      expect(r8d1796Line(bad)).toBe('')
      expect(r8d1796Level(bad)).toBe(0)
      expect(isR8D1796(bad)).toBe(false)
    }
  })

  it('r8d1796Ids 与表键一致', () => {
    expect(r8d1796Ids()).toEqual(Object.keys(R8D1796))
  })

  it('r8d1796Level / isR8D1796 一致', () => {
    for (const key of Object.keys(R8D1796)) expect(r8d1796Level(key)).toBe(r8d1796Of(key)!.level)
    const hit = Object.keys(R8D1796).find((k) => r8d1796Level(k) >= 1)!
    expect(isR8D1796(hit)).toBe(true)
    expect(isR8D1796('nope')).toBe(false)
  })

  it('r8d1796Line 含文字', () => {
    const key = Object.keys(R8D1796)[0]
    expect(r8d1796Line(key)).toContain(r8d1796Of(key)!.text)
  })
})
