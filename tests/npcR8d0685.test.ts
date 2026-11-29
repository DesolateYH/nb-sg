import { describe, it, expect } from 'vitest'
import { R8D0685, r8d0685Of, r8d0685Line, r8d0685Level, isR8D0685, r8d0685Ids } from '../shared/social/npcR8d0685'

describe('NPC 节俭韵', () => {
  it('每人都有节俭韵记录', () => {
    for (const key of Object.keys(R8D0685)) {
      const v = r8d0685Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0685Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0685)[0]
    const v = r8d0685Of(key)!
    v.text = '污染'
    expect(r8d0685Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0685Of(bad)).toBeNull()
      expect(r8d0685Line(bad)).toBe('')
      expect(r8d0685Level(bad)).toBe(0)
      expect(isR8D0685(bad)).toBe(false)
    }
  })

  it('r8d0685Ids 与表键一致', () => {
    expect(r8d0685Ids()).toEqual(Object.keys(R8D0685))
  })

  it('r8d0685Level / isR8D0685 一致', () => {
    for (const key of Object.keys(R8D0685)) expect(r8d0685Level(key)).toBe(r8d0685Of(key)!.level)
    const hit = Object.keys(R8D0685).find((k) => r8d0685Level(k) >= 5)!
    expect(isR8D0685(hit)).toBe(true)
    expect(isR8D0685('nope')).toBe(false)
  })

  it('r8d0685Line 含文字', () => {
    const key = Object.keys(R8D0685)[0]
    expect(r8d0685Line(key)).toContain(r8d0685Of(key)!.text)
  })
})
