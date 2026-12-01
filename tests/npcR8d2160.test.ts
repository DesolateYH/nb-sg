import { describe, it, expect } from 'vitest'
import { R8D2160, r8d2160Of, r8d2160Line, r8d2160Level, isR8D2160, r8d2160Ids } from '../shared/social/npcR8d2160'

describe('NPC 朴实姿', () => {
  it('每人都有朴实姿记录', () => {
    for (const key of Object.keys(R8D2160)) {
      const v = r8d2160Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2160Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2160)[0]
    const v = r8d2160Of(key)!
    v.text = '污染'
    expect(r8d2160Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2160Of(bad)).toBeNull()
      expect(r8d2160Line(bad)).toBe('')
      expect(r8d2160Level(bad)).toBe(0)
      expect(isR8D2160(bad)).toBe(false)
    }
  })

  it('r8d2160Ids 与表键一致', () => {
    expect(r8d2160Ids()).toEqual(Object.keys(R8D2160))
  })

  it('r8d2160Level / isR8D2160 一致', () => {
    for (const key of Object.keys(R8D2160)) expect(r8d2160Level(key)).toBe(r8d2160Of(key)!.level)
    const hit = Object.keys(R8D2160).find((k) => r8d2160Level(k) >= 5)!
    expect(isR8D2160(hit)).toBe(true)
    expect(isR8D2160('nope')).toBe(false)
  })

  it('r8d2160Line 含文字', () => {
    const key = Object.keys(R8D2160)[0]
    expect(r8d2160Line(key)).toContain(r8d2160Of(key)!.text)
  })
})
