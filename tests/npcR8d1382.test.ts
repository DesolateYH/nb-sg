import { describe, it, expect } from 'vitest'
import { R8D1382, r8d1382Of, r8d1382Line, r8d1382Level, isR8D1382, r8d1382Ids } from '../shared/social/npcR8d1382'

describe('NPC 周到念', () => {
  it('每人都有周到念记录', () => {
    for (const key of Object.keys(R8D1382)) {
      const v = r8d1382Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1382Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1382)[0]
    const v = r8d1382Of(key)!
    v.text = '污染'
    expect(r8d1382Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1382Of(bad)).toBeNull()
      expect(r8d1382Line(bad)).toBe('')
      expect(r8d1382Level(bad)).toBe(0)
      expect(isR8D1382(bad)).toBe(false)
    }
  })

  it('r8d1382Ids 与表键一致', () => {
    expect(r8d1382Ids()).toEqual(Object.keys(R8D1382))
  })

  it('r8d1382Level / isR8D1382 一致', () => {
    for (const key of Object.keys(R8D1382)) expect(r8d1382Level(key)).toBe(r8d1382Of(key)!.level)
    const hit = Object.keys(R8D1382).find((k) => r8d1382Level(k) >= 2)!
    expect(isR8D1382(hit)).toBe(true)
    expect(isR8D1382('nope')).toBe(false)
  })

  it('r8d1382Line 含文字', () => {
    const key = Object.keys(R8D1382)[0]
    expect(r8d1382Line(key)).toContain(r8d1382Of(key)!.text)
  })
})
