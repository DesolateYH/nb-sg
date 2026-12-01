import { describe, it, expect } from 'vitest'
import { R8D2774, r8d2774Of, r8d2774Line, r8d2774Level, isR8D2774, r8d2774Ids } from '../shared/social/npcR8d2774'

describe('NPC 粗犷朗', () => {
  it('每人都有粗犷朗记录', () => {
    for (const key of Object.keys(R8D2774)) {
      const v = r8d2774Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2774Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2774)[0]
    const v = r8d2774Of(key)!
    v.text = '污染'
    expect(r8d2774Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2774Of(bad)).toBeNull()
      expect(r8d2774Line(bad)).toBe('')
      expect(r8d2774Level(bad)).toBe(0)
      expect(isR8D2774(bad)).toBe(false)
    }
  })

  it('r8d2774Ids 与表键一致', () => {
    expect(r8d2774Ids()).toEqual(Object.keys(R8D2774))
  })

  it('r8d2774Level / isR8D2774 一致', () => {
    for (const key of Object.keys(R8D2774)) expect(r8d2774Level(key)).toBe(r8d2774Of(key)!.level)
    const hit = Object.keys(R8D2774).find((k) => r8d2774Level(k) >= 4)!
    expect(isR8D2774(hit)).toBe(true)
    expect(isR8D2774('nope')).toBe(false)
  })

  it('r8d2774Line 含文字', () => {
    const key = Object.keys(R8D2774)[0]
    expect(r8d2774Line(key)).toContain(r8d2774Of(key)!.text)
  })
})
