import { describe, it, expect } from 'vitest'
import { R8D1479, r8d1479Of, r8d1479Line, r8d1479Level, isR8D1479, r8d1479Ids } from '../shared/social/npcR8d1479'

describe('NPC 细腻思', () => {
  it('每人都有细腻思记录', () => {
    for (const key of Object.keys(R8D1479)) {
      const v = r8d1479Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1479Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1479)[0]
    const v = r8d1479Of(key)!
    v.text = '污染'
    expect(r8d1479Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1479Of(bad)).toBeNull()
      expect(r8d1479Line(bad)).toBe('')
      expect(r8d1479Level(bad)).toBe(0)
      expect(isR8D1479(bad)).toBe(false)
    }
  })

  it('r8d1479Ids 与表键一致', () => {
    expect(r8d1479Ids()).toEqual(Object.keys(R8D1479))
  })

  it('r8d1479Level / isR8D1479 一致', () => {
    for (const key of Object.keys(R8D1479)) expect(r8d1479Level(key)).toBe(r8d1479Of(key)!.level)
    const hit = Object.keys(R8D1479).find((k) => r8d1479Level(k) >= 4)!
    expect(isR8D1479(hit)).toBe(true)
    expect(isR8D1479('nope')).toBe(false)
  })

  it('r8d1479Line 含文字', () => {
    const key = Object.keys(R8D1479)[0]
    expect(r8d1479Line(key)).toContain(r8d1479Of(key)!.text)
  })
})
