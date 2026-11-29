import { describe, it, expect } from 'vitest'
import { R8D0999, r8d0999Of, r8d0999Line, r8d0999Level, isR8D0999, r8d0999Ids } from '../shared/social/npcR8d0999'

describe('NPC 机智锋', () => {
  it('每人都有机智锋记录', () => {
    for (const key of Object.keys(R8D0999)) {
      const v = r8d0999Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0999Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0999)[0]
    const v = r8d0999Of(key)!
    v.text = '污染'
    expect(r8d0999Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0999Of(bad)).toBeNull()
      expect(r8d0999Line(bad)).toBe('')
      expect(r8d0999Level(bad)).toBe(0)
      expect(isR8D0999(bad)).toBe(false)
    }
  })

  it('r8d0999Ids 与表键一致', () => {
    expect(r8d0999Ids()).toEqual(Object.keys(R8D0999))
  })

  it('r8d0999Level / isR8D0999 一致', () => {
    for (const key of Object.keys(R8D0999)) expect(r8d0999Level(key)).toBe(r8d0999Of(key)!.level)
    const hit = Object.keys(R8D0999).find((k) => r8d0999Level(k) >= 4)!
    expect(isR8D0999(hit)).toBe(true)
    expect(isR8D0999('nope')).toBe(false)
  })

  it('r8d0999Line 含文字', () => {
    const key = Object.keys(R8D0999)[0]
    expect(r8d0999Line(key)).toContain(r8d0999Of(key)!.text)
  })
})
