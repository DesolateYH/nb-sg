import { describe, it, expect } from 'vitest'
import { R8D1012, r8d1012Of, r8d1012Line, r8d1012Level, isR8D1012, r8d1012Ids } from '../shared/social/npcR8d1012'

describe('NPC 镇定志', () => {
  it('每人都有镇定志记录', () => {
    for (const key of Object.keys(R8D1012)) {
      const v = r8d1012Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1012Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1012)[0]
    const v = r8d1012Of(key)!
    v.text = '污染'
    expect(r8d1012Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1012Of(bad)).toBeNull()
      expect(r8d1012Line(bad)).toBe('')
      expect(r8d1012Level(bad)).toBe(0)
      expect(isR8D1012(bad)).toBe(false)
    }
  })

  it('r8d1012Ids 与表键一致', () => {
    expect(r8d1012Ids()).toEqual(Object.keys(R8D1012))
  })

  it('r8d1012Level / isR8D1012 一致', () => {
    for (const key of Object.keys(R8D1012)) expect(r8d1012Level(key)).toBe(r8d1012Of(key)!.level)
    const hit = Object.keys(R8D1012).find((k) => r8d1012Level(k) >= 2)!
    expect(isR8D1012(hit)).toBe(true)
    expect(isR8D1012('nope')).toBe(false)
  })

  it('r8d1012Line 含文字', () => {
    const key = Object.keys(R8D1012)[0]
    expect(r8d1012Line(key)).toContain(r8d1012Of(key)!.text)
  })
})
