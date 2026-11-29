import { describe, it, expect } from 'vitest'
import { R8D0942, r8d0942Of, r8d0942Line, r8d0942Level, isR8D0942, r8d0942Ids } from '../shared/social/npcR8d0942'

describe('NPC 虚心锋', () => {
  it('每人都有虚心锋记录', () => {
    for (const key of Object.keys(R8D0942)) {
      const v = r8d0942Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0942Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0942)[0]
    const v = r8d0942Of(key)!
    v.text = '污染'
    expect(r8d0942Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0942Of(bad)).toBeNull()
      expect(r8d0942Line(bad)).toBe('')
      expect(r8d0942Level(bad)).toBe(0)
      expect(isR8D0942(bad)).toBe(false)
    }
  })

  it('r8d0942Ids 与表键一致', () => {
    expect(r8d0942Ids()).toEqual(Object.keys(R8D0942))
  })

  it('r8d0942Level / isR8D0942 一致', () => {
    for (const key of Object.keys(R8D0942)) expect(r8d0942Level(key)).toBe(r8d0942Of(key)!.level)
    const hit = Object.keys(R8D0942).find((k) => r8d0942Level(k) >= 2)!
    expect(isR8D0942(hit)).toBe(true)
    expect(isR8D0942('nope')).toBe(false)
  })

  it('r8d0942Line 含文字', () => {
    const key = Object.keys(R8D0942)[0]
    expect(r8d0942Line(key)).toContain(r8d0942Of(key)!.text)
  })
})
