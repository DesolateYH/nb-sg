import { describe, it, expect } from 'vitest'
import { R8D2681, r8d2681Of, r8d2681Line, r8d2681Level, isR8D2681, r8d2681Ids } from '../shared/social/npcR8d2681'

describe('NPC 体贴韧', () => {
  it('每人都有体贴韧记录', () => {
    for (const key of Object.keys(R8D2681)) {
      const v = r8d2681Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2681Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2681)[0]
    const v = r8d2681Of(key)!
    v.text = '污染'
    expect(r8d2681Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2681Of(bad)).toBeNull()
      expect(r8d2681Line(bad)).toBe('')
      expect(r8d2681Level(bad)).toBe(0)
      expect(isR8D2681(bad)).toBe(false)
    }
  })

  it('r8d2681Ids 与表键一致', () => {
    expect(r8d2681Ids()).toEqual(Object.keys(R8D2681))
  })

  it('r8d2681Level / isR8D2681 一致', () => {
    for (const key of Object.keys(R8D2681)) expect(r8d2681Level(key)).toBe(r8d2681Of(key)!.level)
    const hit = Object.keys(R8D2681).find((k) => r8d2681Level(k) >= 1)!
    expect(isR8D2681(hit)).toBe(true)
    expect(isR8D2681('nope')).toBe(false)
  })

  it('r8d2681Line 含文字', () => {
    const key = Object.keys(R8D2681)[0]
    expect(r8d2681Line(key)).toContain(r8d2681Of(key)!.text)
  })
})
