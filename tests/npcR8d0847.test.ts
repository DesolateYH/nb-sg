import { describe, it, expect } from 'vitest'
import { R8D0847, r8d0847Of, r8d0847Line, r8d0847Level, isR8D0847, r8d0847Ids } from '../shared/social/npcR8d0847'

describe('NPC 精明胆', () => {
  it('每人都有精明胆记录', () => {
    for (const key of Object.keys(R8D0847)) {
      const v = r8d0847Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0847Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0847)[0]
    const v = r8d0847Of(key)!
    v.text = '污染'
    expect(r8d0847Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0847Of(bad)).toBeNull()
      expect(r8d0847Line(bad)).toBe('')
      expect(r8d0847Level(bad)).toBe(0)
      expect(isR8D0847(bad)).toBe(false)
    }
  })

  it('r8d0847Ids 与表键一致', () => {
    expect(r8d0847Ids()).toEqual(Object.keys(R8D0847))
  })

  it('r8d0847Level / isR8D0847 一致', () => {
    for (const key of Object.keys(R8D0847)) expect(r8d0847Level(key)).toBe(r8d0847Of(key)!.level)
    const hit = Object.keys(R8D0847).find((k) => r8d0847Level(k) >= 2)!
    expect(isR8D0847(hit)).toBe(true)
    expect(isR8D0847('nope')).toBe(false)
  })

  it('r8d0847Line 含文字', () => {
    const key = Object.keys(R8D0847)[0]
    expect(r8d0847Line(key)).toContain(r8d0847Of(key)!.text)
  })
})
