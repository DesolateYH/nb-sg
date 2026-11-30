import { describe, it, expect } from 'vitest'
import { R8D1084, r8d1084Of, r8d1084Line, r8d1084Level, isR8D1084, r8d1084Ids } from '../shared/social/npcR8d1084'

describe('NPC 朴素志', () => {
  it('每人都有朴素志记录', () => {
    for (const key of Object.keys(R8D1084)) {
      const v = r8d1084Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1084Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1084)[0]
    const v = r8d1084Of(key)!
    v.text = '污染'
    expect(r8d1084Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1084Of(bad)).toBeNull()
      expect(r8d1084Line(bad)).toBe('')
      expect(r8d1084Level(bad)).toBe(0)
      expect(isR8D1084(bad)).toBe(false)
    }
  })

  it('r8d1084Ids 与表键一致', () => {
    expect(r8d1084Ids()).toEqual(Object.keys(R8D1084))
  })

  it('r8d1084Level / isR8D1084 一致', () => {
    for (const key of Object.keys(R8D1084)) expect(r8d1084Level(key)).toBe(r8d1084Of(key)!.level)
    const hit = Object.keys(R8D1084).find((k) => r8d1084Level(k) >= 4)!
    expect(isR8D1084(hit)).toBe(true)
    expect(isR8D1084('nope')).toBe(false)
  })

  it('r8d1084Line 含文字', () => {
    const key = Object.keys(R8D1084)[0]
    expect(r8d1084Line(key)).toContain(r8d1084Of(key)!.text)
  })
})
