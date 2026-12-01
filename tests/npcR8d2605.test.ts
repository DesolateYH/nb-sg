import { describe, it, expect } from 'vitest'
import { R8D2605, r8d2605Of, r8d2605Line, r8d2605Level, isR8D2605, r8d2605Ids } from '../shared/social/npcR8d2605'

describe('NPC 敏锐韧', () => {
  it('每人都有敏锐韧记录', () => {
    for (const key of Object.keys(R8D2605)) {
      const v = r8d2605Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2605Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2605)[0]
    const v = r8d2605Of(key)!
    v.text = '污染'
    expect(r8d2605Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2605Of(bad)).toBeNull()
      expect(r8d2605Line(bad)).toBe('')
      expect(r8d2605Level(bad)).toBe(0)
      expect(isR8D2605(bad)).toBe(false)
    }
  })

  it('r8d2605Ids 与表键一致', () => {
    expect(r8d2605Ids()).toEqual(Object.keys(R8D2605))
  })

  it('r8d2605Level / isR8D2605 一致', () => {
    for (const key of Object.keys(R8D2605)) expect(r8d2605Level(key)).toBe(r8d2605Of(key)!.level)
    const hit = Object.keys(R8D2605).find((k) => r8d2605Level(k) >= 5)!
    expect(isR8D2605(hit)).toBe(true)
    expect(isR8D2605('nope')).toBe(false)
  })

  it('r8d2605Line 含文字', () => {
    const key = Object.keys(R8D2605)[0]
    expect(r8d2605Line(key)).toContain(r8d2605Of(key)!.text)
  })
})
