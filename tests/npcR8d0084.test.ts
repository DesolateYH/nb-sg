import { describe, it, expect } from 'vitest'
import { R8D0084, r8d0084Of, r8d0084Line, r8d0084Level, isR8D0084, r8d0084Ids } from '../shared/social/npcR8d0084'

describe('NPC 朴素度', () => {
  it('每人都有朴素度记录', () => {
    for (const key of Object.keys(R8D0084)) {
      const v = r8d0084Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0084Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0084)[0]
    const v = r8d0084Of(key)!
    v.text = '污染'
    expect(r8d0084Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0084Of(bad)).toBeNull()
      expect(r8d0084Line(bad)).toBe('')
      expect(r8d0084Level(bad)).toBe(0)
      expect(isR8D0084(bad)).toBe(false)
    }
  })

  it('r8d0084Ids 与表键一致', () => {
    expect(r8d0084Ids()).toEqual(Object.keys(R8D0084))
  })

  it('r8d0084Level / isR8D0084 一致', () => {
    for (const key of Object.keys(R8D0084)) expect(r8d0084Level(key)).toBe(r8d0084Of(key)!.level)
    const hit = Object.keys(R8D0084).find((k) => r8d0084Level(k) >= 4)!
    expect(isR8D0084(hit)).toBe(true)
    expect(isR8D0084('nope')).toBe(false)
  })

  it('r8d0084Line 含文字', () => {
    const key = Object.keys(R8D0084)[0]
    expect(r8d0084Line(key)).toContain(r8d0084Of(key)!.text)
  })
})
