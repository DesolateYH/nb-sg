import { describe, it, expect } from 'vitest'
import { R8D2284, r8d2284Of, r8d2284Line, r8d2284Level, isR8D2284, r8d2284Ids } from '../shared/social/npcR8d2284'

describe('NPC 朴素态', () => {
  it('每人都有朴素态记录', () => {
    for (const key of Object.keys(R8D2284)) {
      const v = r8d2284Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2284Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2284)[0]
    const v = r8d2284Of(key)!
    v.text = '污染'
    expect(r8d2284Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2284Of(bad)).toBeNull()
      expect(r8d2284Line(bad)).toBe('')
      expect(r8d2284Level(bad)).toBe(0)
      expect(isR8D2284(bad)).toBe(false)
    }
  })

  it('r8d2284Ids 与表键一致', () => {
    expect(r8d2284Ids()).toEqual(Object.keys(R8D2284))
  })

  it('r8d2284Level / isR8D2284 一致', () => {
    for (const key of Object.keys(R8D2284)) expect(r8d2284Level(key)).toBe(r8d2284Of(key)!.level)
    const hit = Object.keys(R8D2284).find((k) => r8d2284Level(k) >= 4)!
    expect(isR8D2284(hit)).toBe(true)
    expect(isR8D2284('nope')).toBe(false)
  })

  it('r8d2284Line 含文字', () => {
    const key = Object.keys(R8D2284)[0]
    expect(r8d2284Line(key)).toContain(r8d2284Of(key)!.text)
  })
})
