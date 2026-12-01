import { describe, it, expect } from 'vitest'
import { R8D2728, r8d2728Of, r8d2728Line, r8d2728Level, isR8D2728, r8d2728Ids } from '../shared/social/npcR8d2728'

describe('NPC 老实朗', () => {
  it('每人都有老实朗记录', () => {
    for (const key of Object.keys(R8D2728)) {
      const v = r8d2728Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2728Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2728)[0]
    const v = r8d2728Of(key)!
    v.text = '污染'
    expect(r8d2728Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2728Of(bad)).toBeNull()
      expect(r8d2728Line(bad)).toBe('')
      expect(r8d2728Level(bad)).toBe(0)
      expect(isR8D2728(bad)).toBe(false)
    }
  })

  it('r8d2728Ids 与表键一致', () => {
    expect(r8d2728Ids()).toEqual(Object.keys(R8D2728))
  })

  it('r8d2728Level / isR8D2728 一致', () => {
    for (const key of Object.keys(R8D2728)) expect(r8d2728Level(key)).toBe(r8d2728Of(key)!.level)
    const hit = Object.keys(R8D2728).find((k) => r8d2728Level(k) >= 3)!
    expect(isR8D2728(hit)).toBe(true)
    expect(isR8D2728('nope')).toBe(false)
  })

  it('r8d2728Line 含文字', () => {
    const key = Object.keys(R8D2728)[0]
    expect(r8d2728Line(key)).toContain(r8d2728Of(key)!.text)
  })
})
