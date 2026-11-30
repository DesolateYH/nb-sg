import { describe, it, expect } from 'vitest'
import { R8D1627, r8d1627Of, r8d1627Line, r8d1627Level, isR8D1627, r8d1627Ids } from '../shared/social/npcR8d1627'

describe('NPC 稳重识', () => {
  it('每人都有稳重识记录', () => {
    for (const key of Object.keys(R8D1627)) {
      const v = r8d1627Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1627Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1627)[0]
    const v = r8d1627Of(key)!
    v.text = '污染'
    expect(r8d1627Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1627Of(bad)).toBeNull()
      expect(r8d1627Line(bad)).toBe('')
      expect(r8d1627Level(bad)).toBe(0)
      expect(isR8D1627(bad)).toBe(false)
    }
  })

  it('r8d1627Ids 与表键一致', () => {
    expect(r8d1627Ids()).toEqual(Object.keys(R8D1627))
  })

  it('r8d1627Level / isR8D1627 一致', () => {
    for (const key of Object.keys(R8D1627)) expect(r8d1627Level(key)).toBe(r8d1627Of(key)!.level)
    const hit = Object.keys(R8D1627).find((k) => r8d1627Level(k) >= 2)!
    expect(isR8D1627(hit)).toBe(true)
    expect(isR8D1627('nope')).toBe(false)
  })

  it('r8d1627Line 含文字', () => {
    const key = Object.keys(R8D1627)[0]
    expect(r8d1627Line(key)).toContain(r8d1627Of(key)!.text)
  })
})
