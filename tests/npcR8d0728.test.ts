import { describe, it, expect } from 'vitest'
import { R8D0728, r8d0728Of, r8d0728Line, r8d0728Level, isR8D0728, r8d0728Ids } from '../shared/social/npcR8d0728'

describe('NPC 老实骨', () => {
  it('每人都有老实骨记录', () => {
    for (const key of Object.keys(R8D0728)) {
      const v = r8d0728Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0728Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0728)[0]
    const v = r8d0728Of(key)!
    v.text = '污染'
    expect(r8d0728Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0728Of(bad)).toBeNull()
      expect(r8d0728Line(bad)).toBe('')
      expect(r8d0728Level(bad)).toBe(0)
      expect(isR8D0728(bad)).toBe(false)
    }
  })

  it('r8d0728Ids 与表键一致', () => {
    expect(r8d0728Ids()).toEqual(Object.keys(R8D0728))
  })

  it('r8d0728Level / isR8D0728 一致', () => {
    for (const key of Object.keys(R8D0728)) expect(r8d0728Level(key)).toBe(r8d0728Of(key)!.level)
    const hit = Object.keys(R8D0728).find((k) => r8d0728Level(k) >= 3)!
    expect(isR8D0728(hit)).toBe(true)
    expect(isR8D0728('nope')).toBe(false)
  })

  it('r8d0728Line 含文字', () => {
    const key = Object.keys(R8D0728)[0]
    expect(r8d0728Line(key)).toContain(r8d0728Of(key)!.text)
  })
})
