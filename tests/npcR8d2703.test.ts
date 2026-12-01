import { describe, it, expect } from 'vitest'
import { R8D2703, r8d2703Of, r8d2703Line, r8d2703Level, isR8D2703, r8d2703Ids } from '../shared/social/npcR8d2703'

describe('NPC 机敏朗', () => {
  it('每人都有机敏朗记录', () => {
    for (const key of Object.keys(R8D2703)) {
      const v = r8d2703Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2703Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2703)[0]
    const v = r8d2703Of(key)!
    v.text = '污染'
    expect(r8d2703Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2703Of(bad)).toBeNull()
      expect(r8d2703Line(bad)).toBe('')
      expect(r8d2703Level(bad)).toBe(0)
      expect(isR8D2703(bad)).toBe(false)
    }
  })

  it('r8d2703Ids 与表键一致', () => {
    expect(r8d2703Ids()).toEqual(Object.keys(R8D2703))
  })

  it('r8d2703Level / isR8D2703 一致', () => {
    for (const key of Object.keys(R8D2703)) expect(r8d2703Level(key)).toBe(r8d2703Of(key)!.level)
    const hit = Object.keys(R8D2703).find((k) => r8d2703Level(k) >= 3)!
    expect(isR8D2703(hit)).toBe(true)
    expect(isR8D2703('nope')).toBe(false)
  })

  it('r8d2703Line 含文字', () => {
    const key = Object.keys(R8D2703)[0]
    expect(r8d2703Line(key)).toContain(r8d2703Of(key)!.text)
  })
})
