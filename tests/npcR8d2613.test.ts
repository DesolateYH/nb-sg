import { describe, it, expect } from 'vitest'
import { R8D2613, r8d2613Of, r8d2613Line, r8d2613Level, isR8D2613, r8d2613Ids } from '../shared/social/npcR8d2613'

describe('NPC 果断韧', () => {
  it('每人都有果断韧记录', () => {
    for (const key of Object.keys(R8D2613)) {
      const v = r8d2613Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2613Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2613)[0]
    const v = r8d2613Of(key)!
    v.text = '污染'
    expect(r8d2613Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2613Of(bad)).toBeNull()
      expect(r8d2613Line(bad)).toBe('')
      expect(r8d2613Level(bad)).toBe(0)
      expect(isR8D2613(bad)).toBe(false)
    }
  })

  it('r8d2613Ids 与表键一致', () => {
    expect(r8d2613Ids()).toEqual(Object.keys(R8D2613))
  })

  it('r8d2613Level / isR8D2613 一致', () => {
    for (const key of Object.keys(R8D2613)) expect(r8d2613Level(key)).toBe(r8d2613Of(key)!.level)
    const hit = Object.keys(R8D2613).find((k) => r8d2613Level(k) >= 3)!
    expect(isR8D2613(hit)).toBe(true)
    expect(isR8D2613('nope')).toBe(false)
  })

  it('r8d2613Line 含文字', () => {
    const key = Object.keys(R8D2613)[0]
    expect(r8d2613Line(key)).toContain(r8d2613Of(key)!.text)
  })
})
