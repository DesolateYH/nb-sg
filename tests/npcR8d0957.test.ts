import { describe, it, expect } from 'vitest'
import { R8D0957, r8d0957Of, r8d0957Line, r8d0957Level, isR8D0957, r8d0957Ids } from '../shared/social/npcR8d0957'

describe('NPC 慈悲锋', () => {
  it('每人都有慈悲锋记录', () => {
    for (const key of Object.keys(R8D0957)) {
      const v = r8d0957Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0957Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0957)[0]
    const v = r8d0957Of(key)!
    v.text = '污染'
    expect(r8d0957Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0957Of(bad)).toBeNull()
      expect(r8d0957Line(bad)).toBe('')
      expect(r8d0957Level(bad)).toBe(0)
      expect(isR8D0957(bad)).toBe(false)
    }
  })

  it('r8d0957Ids 与表键一致', () => {
    expect(r8d0957Ids()).toEqual(Object.keys(R8D0957))
  })

  it('r8d0957Level / isR8D0957 一致', () => {
    for (const key of Object.keys(R8D0957)) expect(r8d0957Level(key)).toBe(r8d0957Of(key)!.level)
    const hit = Object.keys(R8D0957).find((k) => r8d0957Level(k) >= 2)!
    expect(isR8D0957(hit)).toBe(true)
    expect(isR8D0957('nope')).toBe(false)
  })

  it('r8d0957Line 含文字', () => {
    const key = Object.keys(R8D0957)[0]
    expect(r8d0957Line(key)).toContain(r8d0957Of(key)!.text)
  })
})
