import { describe, it, expect } from 'vitest'
import { R8D0284, r8d0284Of, r8d0284Line, r8d0284Level, isR8D0284, r8d0284Ids } from '../shared/social/npcR8d0284'

describe('NPC 朴素性', () => {
  it('每人都有朴素性记录', () => {
    for (const key of Object.keys(R8D0284)) {
      const v = r8d0284Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0284Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0284)[0]
    const v = r8d0284Of(key)!
    v.text = '污染'
    expect(r8d0284Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0284Of(bad)).toBeNull()
      expect(r8d0284Line(bad)).toBe('')
      expect(r8d0284Level(bad)).toBe(0)
      expect(isR8D0284(bad)).toBe(false)
    }
  })

  it('r8d0284Ids 与表键一致', () => {
    expect(r8d0284Ids()).toEqual(Object.keys(R8D0284))
  })

  it('r8d0284Level / isR8D0284 一致', () => {
    for (const key of Object.keys(R8D0284)) expect(r8d0284Level(key)).toBe(r8d0284Of(key)!.level)
    const hit = Object.keys(R8D0284).find((k) => r8d0284Level(k) >= 4)!
    expect(isR8D0284(hit)).toBe(true)
    expect(isR8D0284('nope')).toBe(false)
  })

  it('r8d0284Line 含文字', () => {
    const key = Object.keys(R8D0284)[0]
    expect(r8d0284Line(key)).toContain(r8d0284Of(key)!.text)
  })
})
