import { describe, it, expect } from 'vitest'
import { R8D0681, r8d0681Of, r8d0681Line, r8d0681Level, isR8D0681, r8d0681Ids } from '../shared/social/npcR8d0681'

describe('NPC 体贴韵', () => {
  it('每人都有体贴韵记录', () => {
    for (const key of Object.keys(R8D0681)) {
      const v = r8d0681Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0681Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0681)[0]
    const v = r8d0681Of(key)!
    v.text = '污染'
    expect(r8d0681Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0681Of(bad)).toBeNull()
      expect(r8d0681Line(bad)).toBe('')
      expect(r8d0681Level(bad)).toBe(0)
      expect(isR8D0681(bad)).toBe(false)
    }
  })

  it('r8d0681Ids 与表键一致', () => {
    expect(r8d0681Ids()).toEqual(Object.keys(R8D0681))
  })

  it('r8d0681Level / isR8D0681 一致', () => {
    for (const key of Object.keys(R8D0681)) expect(r8d0681Level(key)).toBe(r8d0681Of(key)!.level)
    const hit = Object.keys(R8D0681).find((k) => r8d0681Level(k) >= 1)!
    expect(isR8D0681(hit)).toBe(true)
    expect(isR8D0681('nope')).toBe(false)
  })

  it('r8d0681Line 含文字', () => {
    const key = Object.keys(R8D0681)[0]
    expect(r8d0681Line(key)).toContain(r8d0681Of(key)!.text)
  })
})
