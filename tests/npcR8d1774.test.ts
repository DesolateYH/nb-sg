import { describe, it, expect } from 'vitest'
import { R8D1774, r8d1774Of, r8d1774Line, r8d1774Level, isR8D1774, r8d1774Ids } from '../shared/social/npcR8d1774'

describe('NPC 粗犷品', () => {
  it('每人都有粗犷品记录', () => {
    for (const key of Object.keys(R8D1774)) {
      const v = r8d1774Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1774Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1774)[0]
    const v = r8d1774Of(key)!
    v.text = '污染'
    expect(r8d1774Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1774Of(bad)).toBeNull()
      expect(r8d1774Line(bad)).toBe('')
      expect(r8d1774Level(bad)).toBe(0)
      expect(isR8D1774(bad)).toBe(false)
    }
  })

  it('r8d1774Ids 与表键一致', () => {
    expect(r8d1774Ids()).toEqual(Object.keys(R8D1774))
  })

  it('r8d1774Level / isR8D1774 一致', () => {
    for (const key of Object.keys(R8D1774)) expect(r8d1774Level(key)).toBe(r8d1774Of(key)!.level)
    const hit = Object.keys(R8D1774).find((k) => r8d1774Level(k) >= 4)!
    expect(isR8D1774(hit)).toBe(true)
    expect(isR8D1774('nope')).toBe(false)
  })

  it('r8d1774Line 含文字', () => {
    const key = Object.keys(R8D1774)[0]
    expect(r8d1774Line(key)).toContain(r8d1774Of(key)!.text)
  })
})
