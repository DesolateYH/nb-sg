import { describe, it, expect } from 'vitest'
import { R8D1685, r8d1685Of, r8d1685Line, r8d1685Level, isR8D1685, r8d1685Ids } from '../shared/social/npcR8d1685'

describe('NPC 节俭识', () => {
  it('每人都有节俭识记录', () => {
    for (const key of Object.keys(R8D1685)) {
      const v = r8d1685Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1685Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1685)[0]
    const v = r8d1685Of(key)!
    v.text = '污染'
    expect(r8d1685Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1685Of(bad)).toBeNull()
      expect(r8d1685Line(bad)).toBe('')
      expect(r8d1685Level(bad)).toBe(0)
      expect(isR8D1685(bad)).toBe(false)
    }
  })

  it('r8d1685Ids 与表键一致', () => {
    expect(r8d1685Ids()).toEqual(Object.keys(R8D1685))
  })

  it('r8d1685Level / isR8D1685 一致', () => {
    for (const key of Object.keys(R8D1685)) expect(r8d1685Level(key)).toBe(r8d1685Of(key)!.level)
    const hit = Object.keys(R8D1685).find((k) => r8d1685Level(k) >= 5)!
    expect(isR8D1685(hit)).toBe(true)
    expect(isR8D1685('nope')).toBe(false)
  })

  it('r8d1685Line 含文字', () => {
    const key = Object.keys(R8D1685)[0]
    expect(r8d1685Line(key)).toContain(r8d1685Of(key)!.text)
  })
})
