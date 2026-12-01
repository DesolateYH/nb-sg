import { describe, it, expect } from 'vitest'
import { R8D2685, r8d2685Of, r8d2685Line, r8d2685Level, isR8D2685, r8d2685Ids } from '../shared/social/npcR8d2685'

describe('NPC 节俭韧', () => {
  it('每人都有节俭韧记录', () => {
    for (const key of Object.keys(R8D2685)) {
      const v = r8d2685Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2685Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2685)[0]
    const v = r8d2685Of(key)!
    v.text = '污染'
    expect(r8d2685Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2685Of(bad)).toBeNull()
      expect(r8d2685Line(bad)).toBe('')
      expect(r8d2685Level(bad)).toBe(0)
      expect(isR8D2685(bad)).toBe(false)
    }
  })

  it('r8d2685Ids 与表键一致', () => {
    expect(r8d2685Ids()).toEqual(Object.keys(R8D2685))
  })

  it('r8d2685Level / isR8D2685 一致', () => {
    for (const key of Object.keys(R8D2685)) expect(r8d2685Level(key)).toBe(r8d2685Of(key)!.level)
    const hit = Object.keys(R8D2685).find((k) => r8d2685Level(k) >= 5)!
    expect(isR8D2685(hit)).toBe(true)
    expect(isR8D2685('nope')).toBe(false)
  })

  it('r8d2685Line 含文字', () => {
    const key = Object.keys(R8D2685)[0]
    expect(r8d2685Line(key)).toContain(r8d2685Of(key)!.text)
  })
})
