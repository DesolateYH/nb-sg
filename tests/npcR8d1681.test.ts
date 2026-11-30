import { describe, it, expect } from 'vitest'
import { R8D1681, r8d1681Of, r8d1681Line, r8d1681Level, isR8D1681, r8d1681Ids } from '../shared/social/npcR8d1681'

describe('NPC 体贴识', () => {
  it('每人都有体贴识记录', () => {
    for (const key of Object.keys(R8D1681)) {
      const v = r8d1681Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1681Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1681)[0]
    const v = r8d1681Of(key)!
    v.text = '污染'
    expect(r8d1681Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1681Of(bad)).toBeNull()
      expect(r8d1681Line(bad)).toBe('')
      expect(r8d1681Level(bad)).toBe(0)
      expect(isR8D1681(bad)).toBe(false)
    }
  })

  it('r8d1681Ids 与表键一致', () => {
    expect(r8d1681Ids()).toEqual(Object.keys(R8D1681))
  })

  it('r8d1681Level / isR8D1681 一致', () => {
    for (const key of Object.keys(R8D1681)) expect(r8d1681Level(key)).toBe(r8d1681Of(key)!.level)
    const hit = Object.keys(R8D1681).find((k) => r8d1681Level(k) >= 1)!
    expect(isR8D1681(hit)).toBe(true)
    expect(isR8D1681('nope')).toBe(false)
  })

  it('r8d1681Line 含文字', () => {
    const key = Object.keys(R8D1681)[0]
    expect(r8d1681Line(key)).toContain(r8d1681Of(key)!.text)
  })
})
