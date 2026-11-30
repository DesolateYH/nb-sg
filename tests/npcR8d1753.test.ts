import { describe, it, expect } from 'vitest'
import { R8D1753, r8d1753Of, r8d1753Line, r8d1753Level, isR8D1753, r8d1753Ids } from '../shared/social/npcR8d1753'

describe('NPC 刚直品', () => {
  it('每人都有刚直品记录', () => {
    for (const key of Object.keys(R8D1753)) {
      const v = r8d1753Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1753Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1753)[0]
    const v = r8d1753Of(key)!
    v.text = '污染'
    expect(r8d1753Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1753Of(bad)).toBeNull()
      expect(r8d1753Line(bad)).toBe('')
      expect(r8d1753Level(bad)).toBe(0)
      expect(isR8D1753(bad)).toBe(false)
    }
  })

  it('r8d1753Ids 与表键一致', () => {
    expect(r8d1753Ids()).toEqual(Object.keys(R8D1753))
  })

  it('r8d1753Level / isR8D1753 一致', () => {
    for (const key of Object.keys(R8D1753)) expect(r8d1753Level(key)).toBe(r8d1753Of(key)!.level)
    const hit = Object.keys(R8D1753).find((k) => r8d1753Level(k) >= 3)!
    expect(isR8D1753(hit)).toBe(true)
    expect(isR8D1753('nope')).toBe(false)
  })

  it('r8d1753Line 含文字', () => {
    const key = Object.keys(R8D1753)[0]
    expect(r8d1753Line(key)).toContain(r8d1753Of(key)!.text)
  })
})
