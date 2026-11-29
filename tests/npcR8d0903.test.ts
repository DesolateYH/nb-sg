import { describe, it, expect } from 'vitest'
import { R8D0903, r8d0903Of, r8d0903Line, r8d0903Level, isR8D0903, r8d0903Ids } from '../shared/social/npcR8d0903'

describe('NPC 机敏锋', () => {
  it('每人都有机敏锋记录', () => {
    for (const key of Object.keys(R8D0903)) {
      const v = r8d0903Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0903Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0903)[0]
    const v = r8d0903Of(key)!
    v.text = '污染'
    expect(r8d0903Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0903Of(bad)).toBeNull()
      expect(r8d0903Line(bad)).toBe('')
      expect(r8d0903Level(bad)).toBe(0)
      expect(isR8D0903(bad)).toBe(false)
    }
  })

  it('r8d0903Ids 与表键一致', () => {
    expect(r8d0903Ids()).toEqual(Object.keys(R8D0903))
  })

  it('r8d0903Level / isR8D0903 一致', () => {
    for (const key of Object.keys(R8D0903)) expect(r8d0903Level(key)).toBe(r8d0903Of(key)!.level)
    const hit = Object.keys(R8D0903).find((k) => r8d0903Level(k) >= 3)!
    expect(isR8D0903(hit)).toBe(true)
    expect(isR8D0903('nope')).toBe(false)
  })

  it('r8d0903Line 含文字', () => {
    const key = Object.keys(R8D0903)[0]
    expect(r8d0903Line(key)).toContain(r8d0903Of(key)!.text)
  })
})
