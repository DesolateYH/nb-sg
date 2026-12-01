import { describe, it, expect } from 'vitest'
import { R8D2890, r8d2890Of, r8d2890Line, r8d2890Level, isR8D2890, r8d2890Ids } from '../shared/social/npcR8d2890'

describe('NPC 守时肃', () => {
  it('每人都有守时肃记录', () => {
    for (const key of Object.keys(R8D2890)) {
      const v = r8d2890Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2890Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2890)[0]
    const v = r8d2890Of(key)!
    v.text = '污染'
    expect(r8d2890Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2890Of(bad)).toBeNull()
      expect(r8d2890Line(bad)).toBe('')
      expect(r8d2890Level(bad)).toBe(0)
      expect(isR8D2890(bad)).toBe(false)
    }
  })

  it('r8d2890Ids 与表键一致', () => {
    expect(r8d2890Ids()).toEqual(Object.keys(R8D2890))
  })

  it('r8d2890Level / isR8D2890 一致', () => {
    for (const key of Object.keys(R8D2890)) expect(r8d2890Level(key)).toBe(r8d2890Of(key)!.level)
    const hit = Object.keys(R8D2890).find((k) => r8d2890Level(k) >= 5)!
    expect(isR8D2890(hit)).toBe(true)
    expect(isR8D2890('nope')).toBe(false)
  })

  it('r8d2890Line 含文字', () => {
    const key = Object.keys(R8D2890)[0]
    expect(r8d2890Line(key)).toContain(r8d2890Of(key)!.text)
  })
})
