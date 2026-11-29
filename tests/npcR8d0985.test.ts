import { describe, it, expect } from 'vitest'
import { R8D0985, r8d0985Of, r8d0985Line, r8d0985Level, isR8D0985, r8d0985Ids } from '../shared/social/npcR8d0985'

describe('NPC 节俭锋', () => {
  it('每人都有节俭锋记录', () => {
    for (const key of Object.keys(R8D0985)) {
      const v = r8d0985Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0985Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0985)[0]
    const v = r8d0985Of(key)!
    v.text = '污染'
    expect(r8d0985Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0985Of(bad)).toBeNull()
      expect(r8d0985Line(bad)).toBe('')
      expect(r8d0985Level(bad)).toBe(0)
      expect(isR8D0985(bad)).toBe(false)
    }
  })

  it('r8d0985Ids 与表键一致', () => {
    expect(r8d0985Ids()).toEqual(Object.keys(R8D0985))
  })

  it('r8d0985Level / isR8D0985 一致', () => {
    for (const key of Object.keys(R8D0985)) expect(r8d0985Level(key)).toBe(r8d0985Of(key)!.level)
    const hit = Object.keys(R8D0985).find((k) => r8d0985Level(k) >= 5)!
    expect(isR8D0985(hit)).toBe(true)
    expect(isR8D0985('nope')).toBe(false)
  })

  it('r8d0985Line 含文字', () => {
    const key = Object.keys(R8D0985)[0]
    expect(r8d0985Line(key)).toContain(r8d0985Of(key)!.text)
  })
})
