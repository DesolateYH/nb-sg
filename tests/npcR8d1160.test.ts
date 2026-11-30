import { describe, it, expect } from 'vitest'
import { R8D1160, r8d1160Of, r8d1160Line, r8d1160Level, isR8D1160, r8d1160Ids } from '../shared/social/npcR8d1160'

describe('NPC 朴实情', () => {
  it('每人都有朴实情记录', () => {
    for (const key of Object.keys(R8D1160)) {
      const v = r8d1160Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1160Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1160)[0]
    const v = r8d1160Of(key)!
    v.text = '污染'
    expect(r8d1160Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1160Of(bad)).toBeNull()
      expect(r8d1160Line(bad)).toBe('')
      expect(r8d1160Level(bad)).toBe(0)
      expect(isR8D1160(bad)).toBe(false)
    }
  })

  it('r8d1160Ids 与表键一致', () => {
    expect(r8d1160Ids()).toEqual(Object.keys(R8D1160))
  })

  it('r8d1160Level / isR8D1160 一致', () => {
    for (const key of Object.keys(R8D1160)) expect(r8d1160Level(key)).toBe(r8d1160Of(key)!.level)
    const hit = Object.keys(R8D1160).find((k) => r8d1160Level(k) >= 5)!
    expect(isR8D1160(hit)).toBe(true)
    expect(isR8D1160('nope')).toBe(false)
  })

  it('r8d1160Line 含文字', () => {
    const key = Object.keys(R8D1160)[0]
    expect(r8d1160Line(key)).toContain(r8d1160Of(key)!.text)
  })
})
