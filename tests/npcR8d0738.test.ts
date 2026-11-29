import { describe, it, expect } from 'vitest'
import { R8D0738, r8d0738Of, r8d0738Line, r8d0738Level, isR8D0738, r8d0738Ids } from '../shared/social/npcR8d0738'

describe('NPC 和善骨', () => {
  it('每人都有和善骨记录', () => {
    for (const key of Object.keys(R8D0738)) {
      const v = r8d0738Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0738Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0738)[0]
    const v = r8d0738Of(key)!
    v.text = '污染'
    expect(r8d0738Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0738Of(bad)).toBeNull()
      expect(r8d0738Line(bad)).toBe('')
      expect(r8d0738Level(bad)).toBe(0)
      expect(isR8D0738(bad)).toBe(false)
    }
  })

  it('r8d0738Ids 与表键一致', () => {
    expect(r8d0738Ids()).toEqual(Object.keys(R8D0738))
  })

  it('r8d0738Level / isR8D0738 一致', () => {
    for (const key of Object.keys(R8D0738)) expect(r8d0738Level(key)).toBe(r8d0738Of(key)!.level)
    const hit = Object.keys(R8D0738).find((k) => r8d0738Level(k) >= 3)!
    expect(isR8D0738(hit)).toBe(true)
    expect(isR8D0738('nope')).toBe(false)
  })

  it('r8d0738Line 含文字', () => {
    const key = Object.keys(R8D0738)[0]
    expect(r8d0738Line(key)).toContain(r8d0738Of(key)!.text)
  })
})
