import { describe, it, expect } from 'vitest'
import { R8D1137, r8d1137Of, r8d1137Line, r8d1137Level, isR8D1137, r8d1137Ids } from '../shared/social/npcR8d1137'

describe('NPC 宽容情', () => {
  it('每人都有宽容情记录', () => {
    for (const key of Object.keys(R8D1137)) {
      const v = r8d1137Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1137Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1137)[0]
    const v = r8d1137Of(key)!
    v.text = '污染'
    expect(r8d1137Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1137Of(bad)).toBeNull()
      expect(r8d1137Line(bad)).toBe('')
      expect(r8d1137Level(bad)).toBe(0)
      expect(isR8D1137(bad)).toBe(false)
    }
  })

  it('r8d1137Ids 与表键一致', () => {
    expect(r8d1137Ids()).toEqual(Object.keys(R8D1137))
  })

  it('r8d1137Level / isR8D1137 一致', () => {
    for (const key of Object.keys(R8D1137)) expect(r8d1137Level(key)).toBe(r8d1137Of(key)!.level)
    const hit = Object.keys(R8D1137).find((k) => r8d1137Level(k) >= 2)!
    expect(isR8D1137(hit)).toBe(true)
    expect(isR8D1137('nope')).toBe(false)
  })

  it('r8d1137Line 含文字', () => {
    const key = Object.keys(R8D1137)[0]
    expect(r8d1137Line(key)).toContain(r8d1137Of(key)!.text)
  })
})
