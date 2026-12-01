import { describe, it, expect } from 'vitest'
import { R8D2969, r8d2969Of, r8d2969Line, r8d2969Level, isR8D2969, r8d2969Ids } from '../shared/social/npcR8d2969'

describe('NPC 英勇穆', () => {
  it('每人都有英勇穆记录', () => {
    for (const key of Object.keys(R8D2969)) {
      const v = r8d2969Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2969Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2969)[0]
    const v = r8d2969Of(key)!
    v.text = '污染'
    expect(r8d2969Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2969Of(bad)).toBeNull()
      expect(r8d2969Line(bad)).toBe('')
      expect(r8d2969Level(bad)).toBe(0)
      expect(isR8D2969(bad)).toBe(false)
    }
  })

  it('r8d2969Ids 与表键一致', () => {
    expect(r8d2969Ids()).toEqual(Object.keys(R8D2969))
  })

  it('r8d2969Level / isR8D2969 一致', () => {
    for (const key of Object.keys(R8D2969)) expect(r8d2969Level(key)).toBe(r8d2969Of(key)!.level)
    const hit = Object.keys(R8D2969).find((k) => r8d2969Level(k) >= 4)!
    expect(isR8D2969(hit)).toBe(true)
    expect(isR8D2969('nope')).toBe(false)
  })

  it('r8d2969Line 含文字', () => {
    const key = Object.keys(R8D2969)[0]
    expect(r8d2969Line(key)).toContain(r8d2969Of(key)!.text)
  })
})
