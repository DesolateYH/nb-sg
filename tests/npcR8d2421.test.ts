import { describe, it, expect } from 'vitest'
import { R8D2421, r8d2421Of, r8d2421Line, r8d2421Level, isR8D2421, r8d2421Ids } from '../shared/social/npcR8d2421'

describe('NPC 认真魄', () => {
  it('每人都有认真魄记录', () => {
    for (const key of Object.keys(R8D2421)) {
      const v = r8d2421Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2421Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2421)[0]
    const v = r8d2421Of(key)!
    v.text = '污染'
    expect(r8d2421Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2421Of(bad)).toBeNull()
      expect(r8d2421Line(bad)).toBe('')
      expect(r8d2421Level(bad)).toBe(0)
      expect(isR8D2421(bad)).toBe(false)
    }
  })

  it('r8d2421Ids 与表键一致', () => {
    expect(r8d2421Ids()).toEqual(Object.keys(R8D2421))
  })

  it('r8d2421Level / isR8D2421 一致', () => {
    for (const key of Object.keys(R8D2421)) expect(r8d2421Level(key)).toBe(r8d2421Of(key)!.level)
    const hit = Object.keys(R8D2421).find((k) => r8d2421Level(k) >= 1)!
    expect(isR8D2421(hit)).toBe(true)
    expect(isR8D2421('nope')).toBe(false)
  })

  it('r8d2421Line 含文字', () => {
    const key = Object.keys(R8D2421)[0]
    expect(r8d2421Line(key)).toContain(r8d2421Of(key)!.text)
  })
})
