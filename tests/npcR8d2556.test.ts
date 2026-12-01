import { describe, it, expect } from 'vitest'
import { R8D2556, r8d2556Of, r8d2556Line, r8d2556Level, isR8D2556, r8d2556Ids } from '../shared/social/npcR8d2556'

describe('NPC 仁厚锐', () => {
  it('每人都有仁厚锐记录', () => {
    for (const key of Object.keys(R8D2556)) {
      const v = r8d2556Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2556Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2556)[0]
    const v = r8d2556Of(key)!
    v.text = '污染'
    expect(r8d2556Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2556Of(bad)).toBeNull()
      expect(r8d2556Line(bad)).toBe('')
      expect(r8d2556Level(bad)).toBe(0)
      expect(isR8D2556(bad)).toBe(false)
    }
  })

  it('r8d2556Ids 与表键一致', () => {
    expect(r8d2556Ids()).toEqual(Object.keys(R8D2556))
  })

  it('r8d2556Level / isR8D2556 一致', () => {
    for (const key of Object.keys(R8D2556)) expect(r8d2556Level(key)).toBe(r8d2556Of(key)!.level)
    const hit = Object.keys(R8D2556).find((k) => r8d2556Level(k) >= 1)!
    expect(isR8D2556(hit)).toBe(true)
    expect(isR8D2556('nope')).toBe(false)
  })

  it('r8d2556Line 含文字', () => {
    const key = Object.keys(R8D2556)[0]
    expect(r8d2556Line(key)).toContain(r8d2556Of(key)!.text)
  })
})
