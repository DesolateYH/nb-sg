import { describe, it, expect } from 'vitest'
import { R8D1715, r8d1715Of, r8d1715Line, r8d1715Level, isR8D1715, r8d1715Ids } from '../shared/social/npcR8d1715'

describe('NPC 刚强品', () => {
  it('每人都有刚强品记录', () => {
    for (const key of Object.keys(R8D1715)) {
      const v = r8d1715Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1715Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1715)[0]
    const v = r8d1715Of(key)!
    v.text = '污染'
    expect(r8d1715Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1715Of(bad)).toBeNull()
      expect(r8d1715Line(bad)).toBe('')
      expect(r8d1715Level(bad)).toBe(0)
      expect(isR8D1715(bad)).toBe(false)
    }
  })

  it('r8d1715Ids 与表键一致', () => {
    expect(r8d1715Ids()).toEqual(Object.keys(R8D1715))
  })

  it('r8d1715Level / isR8D1715 一致', () => {
    for (const key of Object.keys(R8D1715)) expect(r8d1715Level(key)).toBe(r8d1715Of(key)!.level)
    const hit = Object.keys(R8D1715).find((k) => r8d1715Level(k) >= 5)!
    expect(isR8D1715(hit)).toBe(true)
    expect(isR8D1715('nope')).toBe(false)
  })

  it('r8d1715Line 含文字', () => {
    const key = Object.keys(R8D1715)[0]
    expect(r8d1715Line(key)).toContain(r8d1715Of(key)!.text)
  })
})
