import { describe, it, expect } from 'vitest'
import { R8D1545, r8d1545Of, r8d1545Line, r8d1545Level, isR8D1545, r8d1545Ids } from '../shared/social/npcR8d1545'

describe('NPC 警觉见', () => {
  it('每人都有警觉见记录', () => {
    for (const key of Object.keys(R8D1545)) {
      const v = r8d1545Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1545Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1545)[0]
    const v = r8d1545Of(key)!
    v.text = '污染'
    expect(r8d1545Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1545Of(bad)).toBeNull()
      expect(r8d1545Line(bad)).toBe('')
      expect(r8d1545Level(bad)).toBe(0)
      expect(isR8D1545(bad)).toBe(false)
    }
  })

  it('r8d1545Ids 与表键一致', () => {
    expect(r8d1545Ids()).toEqual(Object.keys(R8D1545))
  })

  it('r8d1545Level / isR8D1545 一致', () => {
    for (const key of Object.keys(R8D1545)) expect(r8d1545Level(key)).toBe(r8d1545Of(key)!.level)
    const hit = Object.keys(R8D1545).find((k) => r8d1545Level(k) >= 5)!
    expect(isR8D1545(hit)).toBe(true)
    expect(isR8D1545('nope')).toBe(false)
  })

  it('r8d1545Line 含文字', () => {
    const key = Object.keys(R8D1545)[0]
    expect(r8d1545Line(key)).toContain(r8d1545Of(key)!.text)
  })
})
