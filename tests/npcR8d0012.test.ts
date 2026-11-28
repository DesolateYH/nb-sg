import { describe, it, expect } from 'vitest'
import { R8D0012, r8d0012Of, r8d0012Line, r8d0012Level, isR8D0012, r8d0012Ids } from '../shared/social/npcR8d0012'

describe('NPC 镇定度', () => {
  it('每人都有镇定度记录', () => {
    for (const key of Object.keys(R8D0012)) {
      const v = r8d0012Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0012Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0012)[0]
    const v = r8d0012Of(key)!
    v.text = '污染'
    expect(r8d0012Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0012Of(bad)).toBeNull()
      expect(r8d0012Line(bad)).toBe('')
      expect(r8d0012Level(bad)).toBe(0)
      expect(isR8D0012(bad)).toBe(false)
    }
  })

  it('r8d0012Ids 与表键一致', () => {
    expect(r8d0012Ids()).toEqual(Object.keys(R8D0012))
  })

  it('r8d0012Level / isR8D0012 一致', () => {
    for (const key of Object.keys(R8D0012)) expect(r8d0012Level(key)).toBe(r8d0012Of(key)!.level)
    const hit = Object.keys(R8D0012).find((k) => r8d0012Level(k) >= 2)!
    expect(isR8D0012(hit)).toBe(true)
    expect(isR8D0012('nope')).toBe(false)
  })

  it('r8d0012Line 含文字', () => {
    const key = Object.keys(R8D0012)[0]
    expect(r8d0012Line(key)).toContain(r8d0012Of(key)!.text)
  })
})
