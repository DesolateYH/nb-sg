import { describe, it, expect } from 'vitest'
import { R8D2985, r8d2985Of, r8d2985Line, r8d2985Level, isR8D2985, r8d2985Ids } from '../shared/social/npcR8d2985'

describe('NPC 节俭穆', () => {
  it('每人都有节俭穆记录', () => {
    for (const key of Object.keys(R8D2985)) {
      const v = r8d2985Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2985Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2985)[0]
    const v = r8d2985Of(key)!
    v.text = '污染'
    expect(r8d2985Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2985Of(bad)).toBeNull()
      expect(r8d2985Line(bad)).toBe('')
      expect(r8d2985Level(bad)).toBe(0)
      expect(isR8D2985(bad)).toBe(false)
    }
  })

  it('r8d2985Ids 与表键一致', () => {
    expect(r8d2985Ids()).toEqual(Object.keys(R8D2985))
  })

  it('r8d2985Level / isR8D2985 一致', () => {
    for (const key of Object.keys(R8D2985)) expect(r8d2985Level(key)).toBe(r8d2985Of(key)!.level)
    const hit = Object.keys(R8D2985).find((k) => r8d2985Level(k) >= 5)!
    expect(isR8D2985(hit)).toBe(true)
    expect(isR8D2985('nope')).toBe(false)
  })

  it('r8d2985Line 含文字', () => {
    const key = Object.keys(R8D2985)[0]
    expect(r8d2985Line(key)).toContain(r8d2985Of(key)!.text)
  })
})
