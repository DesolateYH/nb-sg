import { describe, it, expect } from 'vitest'
import { R8D1827, r8d1827Of, r8d1827Line, r8d1827Level, isR8D1827, r8d1827Ids } from '../shared/social/npcR8d1827'

describe('NPC 稳重格', () => {
  it('每人都有稳重格记录', () => {
    for (const key of Object.keys(R8D1827)) {
      const v = r8d1827Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1827Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1827)[0]
    const v = r8d1827Of(key)!
    v.text = '污染'
    expect(r8d1827Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1827Of(bad)).toBeNull()
      expect(r8d1827Line(bad)).toBe('')
      expect(r8d1827Level(bad)).toBe(0)
      expect(isR8D1827(bad)).toBe(false)
    }
  })

  it('r8d1827Ids 与表键一致', () => {
    expect(r8d1827Ids()).toEqual(Object.keys(R8D1827))
  })

  it('r8d1827Level / isR8D1827 一致', () => {
    for (const key of Object.keys(R8D1827)) expect(r8d1827Level(key)).toBe(r8d1827Of(key)!.level)
    const hit = Object.keys(R8D1827).find((k) => r8d1827Level(k) >= 2)!
    expect(isR8D1827(hit)).toBe(true)
    expect(isR8D1827('nope')).toBe(false)
  })

  it('r8d1827Line 含文字', () => {
    const key = Object.keys(R8D1827)[0]
    expect(r8d1827Line(key)).toContain(r8d1827Of(key)!.text)
  })
})
