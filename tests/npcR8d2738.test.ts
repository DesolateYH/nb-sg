import { describe, it, expect } from 'vitest'
import { R8D2738, r8d2738Of, r8d2738Line, r8d2738Level, isR8D2738, r8d2738Ids } from '../shared/social/npcR8d2738'

describe('NPC 和善朗', () => {
  it('每人都有和善朗记录', () => {
    for (const key of Object.keys(R8D2738)) {
      const v = r8d2738Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2738Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2738)[0]
    const v = r8d2738Of(key)!
    v.text = '污染'
    expect(r8d2738Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2738Of(bad)).toBeNull()
      expect(r8d2738Line(bad)).toBe('')
      expect(r8d2738Level(bad)).toBe(0)
      expect(isR8D2738(bad)).toBe(false)
    }
  })

  it('r8d2738Ids 与表键一致', () => {
    expect(r8d2738Ids()).toEqual(Object.keys(R8D2738))
  })

  it('r8d2738Level / isR8D2738 一致', () => {
    for (const key of Object.keys(R8D2738)) expect(r8d2738Level(key)).toBe(r8d2738Of(key)!.level)
    const hit = Object.keys(R8D2738).find((k) => r8d2738Level(k) >= 3)!
    expect(isR8D2738(hit)).toBe(true)
    expect(isR8D2738('nope')).toBe(false)
  })

  it('r8d2738Line 含文字', () => {
    const key = Object.keys(R8D2738)[0]
    expect(r8d2738Line(key)).toContain(r8d2738Of(key)!.text)
  })
})
