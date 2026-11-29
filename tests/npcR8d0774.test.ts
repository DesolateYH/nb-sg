import { describe, it, expect } from 'vitest'
import { R8D0774, r8d0774Of, r8d0774Line, r8d0774Level, isR8D0774, r8d0774Ids } from '../shared/social/npcR8d0774'

describe('NPC 粗犷骨', () => {
  it('每人都有粗犷骨记录', () => {
    for (const key of Object.keys(R8D0774)) {
      const v = r8d0774Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0774Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0774)[0]
    const v = r8d0774Of(key)!
    v.text = '污染'
    expect(r8d0774Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0774Of(bad)).toBeNull()
      expect(r8d0774Line(bad)).toBe('')
      expect(r8d0774Level(bad)).toBe(0)
      expect(isR8D0774(bad)).toBe(false)
    }
  })

  it('r8d0774Ids 与表键一致', () => {
    expect(r8d0774Ids()).toEqual(Object.keys(R8D0774))
  })

  it('r8d0774Level / isR8D0774 一致', () => {
    for (const key of Object.keys(R8D0774)) expect(r8d0774Level(key)).toBe(r8d0774Of(key)!.level)
    const hit = Object.keys(R8D0774).find((k) => r8d0774Level(k) >= 4)!
    expect(isR8D0774(hit)).toBe(true)
    expect(isR8D0774('nope')).toBe(false)
  })

  it('r8d0774Line 含文字', () => {
    const key = Object.keys(R8D0774)[0]
    expect(r8d0774Line(key)).toContain(r8d0774Of(key)!.text)
  })
})
