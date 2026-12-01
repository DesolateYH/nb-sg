import { describe, it, expect } from 'vitest'
import { R8D2479, r8d2479Of, r8d2479Line, r8d2479Level, isR8D2479, r8d2479Ids } from '../shared/social/npcR8d2479'

describe('NPC 细腻魄', () => {
  it('每人都有细腻魄记录', () => {
    for (const key of Object.keys(R8D2479)) {
      const v = r8d2479Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2479Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2479)[0]
    const v = r8d2479Of(key)!
    v.text = '污染'
    expect(r8d2479Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2479Of(bad)).toBeNull()
      expect(r8d2479Line(bad)).toBe('')
      expect(r8d2479Level(bad)).toBe(0)
      expect(isR8D2479(bad)).toBe(false)
    }
  })

  it('r8d2479Ids 与表键一致', () => {
    expect(r8d2479Ids()).toEqual(Object.keys(R8D2479))
  })

  it('r8d2479Level / isR8D2479 一致', () => {
    for (const key of Object.keys(R8D2479)) expect(r8d2479Level(key)).toBe(r8d2479Of(key)!.level)
    const hit = Object.keys(R8D2479).find((k) => r8d2479Level(k) >= 4)!
    expect(isR8D2479(hit)).toBe(true)
    expect(isR8D2479('nope')).toBe(false)
  })

  it('r8d2479Line 含文字', () => {
    const key = Object.keys(R8D2479)[0]
    expect(r8d2479Line(key)).toContain(r8d2479Of(key)!.text)
  })
})
