import { describe, it, expect } from 'vitest'
import { R8D2926, r8d2926Of, r8d2926Line, r8d2926Level, isR8D2926, r8d2926Ids } from '../shared/social/npcR8d2926'

describe('NPC 踏实穆', () => {
  it('每人都有踏实穆记录', () => {
    for (const key of Object.keys(R8D2926)) {
      const v = r8d2926Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2926Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2926)[0]
    const v = r8d2926Of(key)!
    v.text = '污染'
    expect(r8d2926Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2926Of(bad)).toBeNull()
      expect(r8d2926Line(bad)).toBe('')
      expect(r8d2926Level(bad)).toBe(0)
      expect(isR8D2926(bad)).toBe(false)
    }
  })

  it('r8d2926Ids 与表键一致', () => {
    expect(r8d2926Ids()).toEqual(Object.keys(R8D2926))
  })

  it('r8d2926Level / isR8D2926 一致', () => {
    for (const key of Object.keys(R8D2926)) expect(r8d2926Level(key)).toBe(r8d2926Of(key)!.level)
    const hit = Object.keys(R8D2926).find((k) => r8d2926Level(k) >= 1)!
    expect(isR8D2926(hit)).toBe(true)
    expect(isR8D2926('nope')).toBe(false)
  })

  it('r8d2926Line 含文字', () => {
    const key = Object.keys(R8D2926)[0]
    expect(r8d2926Line(key)).toContain(r8d2926Of(key)!.text)
  })
})
