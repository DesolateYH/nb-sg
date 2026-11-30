import { describe, it, expect } from 'vitest'
import { R8D1846, r8d1846Of, r8d1846Line, r8d1846Level, isR8D1846, r8d1846Ids } from '../shared/social/npcR8d1846'

describe('NPC 机警格', () => {
  it('每人都有机警格记录', () => {
    for (const key of Object.keys(R8D1846)) {
      const v = r8d1846Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1846Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1846)[0]
    const v = r8d1846Of(key)!
    v.text = '污染'
    expect(r8d1846Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1846Of(bad)).toBeNull()
      expect(r8d1846Line(bad)).toBe('')
      expect(r8d1846Level(bad)).toBe(0)
      expect(isR8D1846(bad)).toBe(false)
    }
  })

  it('r8d1846Ids 与表键一致', () => {
    expect(r8d1846Ids()).toEqual(Object.keys(R8D1846))
  })

  it('r8d1846Level / isR8D1846 一致', () => {
    for (const key of Object.keys(R8D1846)) expect(r8d1846Level(key)).toBe(r8d1846Of(key)!.level)
    const hit = Object.keys(R8D1846).find((k) => r8d1846Level(k) >= 1)!
    expect(isR8D1846(hit)).toBe(true)
    expect(isR8D1846('nope')).toBe(false)
  })

  it('r8d1846Line 含文字', () => {
    const key = Object.keys(R8D1846)[0]
    expect(r8d1846Line(key)).toContain(r8d1846Of(key)!.text)
  })
})
