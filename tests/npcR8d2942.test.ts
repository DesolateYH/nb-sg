import { describe, it, expect } from 'vitest'
import { R8D2942, r8d2942Of, r8d2942Line, r8d2942Level, isR8D2942, r8d2942Ids } from '../shared/social/npcR8d2942'

describe('NPC 虚心穆', () => {
  it('每人都有虚心穆记录', () => {
    for (const key of Object.keys(R8D2942)) {
      const v = r8d2942Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2942Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2942)[0]
    const v = r8d2942Of(key)!
    v.text = '污染'
    expect(r8d2942Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2942Of(bad)).toBeNull()
      expect(r8d2942Line(bad)).toBe('')
      expect(r8d2942Level(bad)).toBe(0)
      expect(isR8D2942(bad)).toBe(false)
    }
  })

  it('r8d2942Ids 与表键一致', () => {
    expect(r8d2942Ids()).toEqual(Object.keys(R8D2942))
  })

  it('r8d2942Level / isR8D2942 一致', () => {
    for (const key of Object.keys(R8D2942)) expect(r8d2942Level(key)).toBe(r8d2942Of(key)!.level)
    const hit = Object.keys(R8D2942).find((k) => r8d2942Level(k) >= 2)!
    expect(isR8D2942(hit)).toBe(true)
    expect(isR8D2942('nope')).toBe(false)
  })

  it('r8d2942Line 含文字', () => {
    const key = Object.keys(R8D2942)[0]
    expect(r8d2942Line(key)).toContain(r8d2942Of(key)!.text)
  })
})
