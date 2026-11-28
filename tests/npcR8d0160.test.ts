import { describe, it, expect } from 'vitest'
import { R8D0160, r8d0160Of, r8d0160Line, r8d0160Level, isR8D0160, r8d0160Ids } from '../shared/social/npcR8d0160'

describe('NPC 朴实感', () => {
  it('每人都有朴实感记录', () => {
    for (const key of Object.keys(R8D0160)) {
      const v = r8d0160Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0160Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0160)[0]
    const v = r8d0160Of(key)!
    v.text = '污染'
    expect(r8d0160Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0160Of(bad)).toBeNull()
      expect(r8d0160Line(bad)).toBe('')
      expect(r8d0160Level(bad)).toBe(0)
      expect(isR8D0160(bad)).toBe(false)
    }
  })

  it('r8d0160Ids 与表键一致', () => {
    expect(r8d0160Ids()).toEqual(Object.keys(R8D0160))
  })

  it('r8d0160Level / isR8D0160 一致', () => {
    for (const key of Object.keys(R8D0160)) expect(r8d0160Level(key)).toBe(r8d0160Of(key)!.level)
    const hit = Object.keys(R8D0160).find((k) => r8d0160Level(k) >= 5)!
    expect(isR8D0160(hit)).toBe(true)
    expect(isR8D0160('nope')).toBe(false)
  })

  it('r8d0160Line 含文字', () => {
    const key = Object.keys(R8D0160)[0]
    expect(r8d0160Line(key)).toContain(r8d0160Of(key)!.text)
  })
})
