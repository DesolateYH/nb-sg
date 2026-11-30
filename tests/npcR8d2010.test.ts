import { describe, it, expect } from 'vitest'
import { R8D2010, r8d2010Of, r8d2010Line, r8d2010Level, isR8D2010, r8d2010Ids } from '../shared/social/npcR8d2010'

describe('NPC 冷静风', () => {
  it('每人都有冷静风记录', () => {
    for (const key of Object.keys(R8D2010)) {
      const v = r8d2010Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2010Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2010)[0]
    const v = r8d2010Of(key)!
    v.text = '污染'
    expect(r8d2010Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2010Of(bad)).toBeNull()
      expect(r8d2010Line(bad)).toBe('')
      expect(r8d2010Level(bad)).toBe(0)
      expect(isR8D2010(bad)).toBe(false)
    }
  })

  it('r8d2010Ids 与表键一致', () => {
    expect(r8d2010Ids()).toEqual(Object.keys(R8D2010))
  })

  it('r8d2010Level / isR8D2010 一致', () => {
    for (const key of Object.keys(R8D2010)) expect(r8d2010Level(key)).toBe(r8d2010Of(key)!.level)
    const hit = Object.keys(R8D2010).find((k) => r8d2010Level(k) >= 5)!
    expect(isR8D2010(hit)).toBe(true)
    expect(isR8D2010('nope')).toBe(false)
  })

  it('r8d2010Line 含文字', () => {
    const key = Object.keys(R8D2010)[0]
    expect(r8d2010Line(key)).toContain(r8d2010Of(key)!.text)
  })
})
