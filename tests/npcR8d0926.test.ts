import { describe, it, expect } from 'vitest'
import { R8D0926, r8d0926Of, r8d0926Line, r8d0926Level, isR8D0926, r8d0926Ids } from '../shared/social/npcR8d0926'

describe('NPC 踏实锋', () => {
  it('每人都有踏实锋记录', () => {
    for (const key of Object.keys(R8D0926)) {
      const v = r8d0926Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0926Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0926)[0]
    const v = r8d0926Of(key)!
    v.text = '污染'
    expect(r8d0926Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0926Of(bad)).toBeNull()
      expect(r8d0926Line(bad)).toBe('')
      expect(r8d0926Level(bad)).toBe(0)
      expect(isR8D0926(bad)).toBe(false)
    }
  })

  it('r8d0926Ids 与表键一致', () => {
    expect(r8d0926Ids()).toEqual(Object.keys(R8D0926))
  })

  it('r8d0926Level / isR8D0926 一致', () => {
    for (const key of Object.keys(R8D0926)) expect(r8d0926Level(key)).toBe(r8d0926Of(key)!.level)
    const hit = Object.keys(R8D0926).find((k) => r8d0926Level(k) >= 1)!
    expect(isR8D0926(hit)).toBe(true)
    expect(isR8D0926('nope')).toBe(false)
  })

  it('r8d0926Line 含文字', () => {
    const key = Object.keys(R8D0926)[0]
    expect(r8d0926Line(key)).toContain(r8d0926Of(key)!.text)
  })
})
