import { describe, it, expect } from 'vitest'
import { R8D2012, r8d2012Of, r8d2012Line, r8d2012Level, isR8D2012, r8d2012Ids } from '../shared/social/npcR8d2012'

describe('NPC 镇定风', () => {
  it('每人都有镇定风记录', () => {
    for (const key of Object.keys(R8D2012)) {
      const v = r8d2012Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2012Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2012)[0]
    const v = r8d2012Of(key)!
    v.text = '污染'
    expect(r8d2012Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2012Of(bad)).toBeNull()
      expect(r8d2012Line(bad)).toBe('')
      expect(r8d2012Level(bad)).toBe(0)
      expect(isR8D2012(bad)).toBe(false)
    }
  })

  it('r8d2012Ids 与表键一致', () => {
    expect(r8d2012Ids()).toEqual(Object.keys(R8D2012))
  })

  it('r8d2012Level / isR8D2012 一致', () => {
    for (const key of Object.keys(R8D2012)) expect(r8d2012Level(key)).toBe(r8d2012Of(key)!.level)
    const hit = Object.keys(R8D2012).find((k) => r8d2012Level(k) >= 2)!
    expect(isR8D2012(hit)).toBe(true)
    expect(isR8D2012('nope')).toBe(false)
  })

  it('r8d2012Line 含文字', () => {
    const key = Object.keys(R8D2012)[0]
    expect(r8d2012Line(key)).toContain(r8d2012Of(key)!.text)
  })
})
