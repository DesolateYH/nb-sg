import { describe, it, expect } from 'vitest'
import { R8D2382, r8d2382Of, r8d2382Line, r8d2382Level, isR8D2382, r8d2382Ids } from '../shared/social/npcR8d2382'

describe('NPC 周到魂', () => {
  it('每人都有周到魂记录', () => {
    for (const key of Object.keys(R8D2382)) {
      const v = r8d2382Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2382Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2382)[0]
    const v = r8d2382Of(key)!
    v.text = '污染'
    expect(r8d2382Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2382Of(bad)).toBeNull()
      expect(r8d2382Line(bad)).toBe('')
      expect(r8d2382Level(bad)).toBe(0)
      expect(isR8D2382(bad)).toBe(false)
    }
  })

  it('r8d2382Ids 与表键一致', () => {
    expect(r8d2382Ids()).toEqual(Object.keys(R8D2382))
  })

  it('r8d2382Level / isR8D2382 一致', () => {
    for (const key of Object.keys(R8D2382)) expect(r8d2382Level(key)).toBe(r8d2382Of(key)!.level)
    const hit = Object.keys(R8D2382).find((k) => r8d2382Level(k) >= 2)!
    expect(isR8D2382(hit)).toBe(true)
    expect(isR8D2382('nope')).toBe(false)
  })

  it('r8d2382Line 含文字', () => {
    const key = Object.keys(R8D2382)[0]
    expect(r8d2382Line(key)).toContain(r8d2382Of(key)!.text)
  })
})
