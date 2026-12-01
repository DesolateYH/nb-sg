import { describe, it, expect } from 'vitest'
import { R8D2736, r8d2736Of, r8d2736Line, r8d2736Level, isR8D2736, r8d2736Ids } from '../shared/social/npcR8d2736'

describe('NPC 大度朗', () => {
  it('每人都有大度朗记录', () => {
    for (const key of Object.keys(R8D2736)) {
      const v = r8d2736Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2736Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2736)[0]
    const v = r8d2736Of(key)!
    v.text = '污染'
    expect(r8d2736Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2736Of(bad)).toBeNull()
      expect(r8d2736Line(bad)).toBe('')
      expect(r8d2736Level(bad)).toBe(0)
      expect(isR8D2736(bad)).toBe(false)
    }
  })

  it('r8d2736Ids 与表键一致', () => {
    expect(r8d2736Ids()).toEqual(Object.keys(R8D2736))
  })

  it('r8d2736Level / isR8D2736 一致', () => {
    for (const key of Object.keys(R8D2736)) expect(r8d2736Level(key)).toBe(r8d2736Of(key)!.level)
    const hit = Object.keys(R8D2736).find((k) => r8d2736Level(k) >= 1)!
    expect(isR8D2736(hit)).toBe(true)
    expect(isR8D2736('nope')).toBe(false)
  })

  it('r8d2736Line 含文字', () => {
    const key = Object.keys(R8D2736)[0]
    expect(r8d2736Line(key)).toContain(r8d2736Of(key)!.text)
  })
})
