import { describe, it, expect } from 'vitest'
import { R8D0484, r8d0484Of, r8d0484Line, r8d0484Level, isR8D0484, r8d0484Ids } from '../shared/social/npcR8d0484'

describe('NPC 朴素气', () => {
  it('每人都有朴素气记录', () => {
    for (const key of Object.keys(R8D0484)) {
      const v = r8d0484Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0484Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0484)[0]
    const v = r8d0484Of(key)!
    v.text = '污染'
    expect(r8d0484Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0484Of(bad)).toBeNull()
      expect(r8d0484Line(bad)).toBe('')
      expect(r8d0484Level(bad)).toBe(0)
      expect(isR8D0484(bad)).toBe(false)
    }
  })

  it('r8d0484Ids 与表键一致', () => {
    expect(r8d0484Ids()).toEqual(Object.keys(R8D0484))
  })

  it('r8d0484Level / isR8D0484 一致', () => {
    for (const key of Object.keys(R8D0484)) expect(r8d0484Level(key)).toBe(r8d0484Of(key)!.level)
    const hit = Object.keys(R8D0484).find((k) => r8d0484Level(k) >= 4)!
    expect(isR8D0484(hit)).toBe(true)
    expect(isR8D0484('nope')).toBe(false)
  })

  it('r8d0484Line 含文字', () => {
    const key = Object.keys(R8D0484)[0]
    expect(r8d0484Line(key)).toContain(r8d0484Of(key)!.text)
  })
})
