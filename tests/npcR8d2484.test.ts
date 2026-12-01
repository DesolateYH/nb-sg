import { describe, it, expect } from 'vitest'
import { R8D2484, r8d2484Of, r8d2484Line, r8d2484Level, isR8D2484, r8d2484Ids } from '../shared/social/npcR8d2484'

describe('NPC 朴素魄', () => {
  it('每人都有朴素魄记录', () => {
    for (const key of Object.keys(R8D2484)) {
      const v = r8d2484Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2484Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2484)[0]
    const v = r8d2484Of(key)!
    v.text = '污染'
    expect(r8d2484Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2484Of(bad)).toBeNull()
      expect(r8d2484Line(bad)).toBe('')
      expect(r8d2484Level(bad)).toBe(0)
      expect(isR8D2484(bad)).toBe(false)
    }
  })

  it('r8d2484Ids 与表键一致', () => {
    expect(r8d2484Ids()).toEqual(Object.keys(R8D2484))
  })

  it('r8d2484Level / isR8D2484 一致', () => {
    for (const key of Object.keys(R8D2484)) expect(r8d2484Level(key)).toBe(r8d2484Of(key)!.level)
    const hit = Object.keys(R8D2484).find((k) => r8d2484Level(k) >= 4)!
    expect(isR8D2484(hit)).toBe(true)
    expect(isR8D2484('nope')).toBe(false)
  })

  it('r8d2484Line 含文字', () => {
    const key = Object.keys(R8D2484)[0]
    expect(r8d2484Line(key)).toContain(r8d2484Of(key)!.text)
  })
})
