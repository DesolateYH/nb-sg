import { describe, it, expect } from 'vitest'
import { R8D0639, r8d0639Of, r8d0639Line, r8d0639Level, isR8D0639, r8d0639Ids } from '../shared/social/npcR8d0639'

describe('NPC 温和韵', () => {
  it('每人都有温和韵记录', () => {
    for (const key of Object.keys(R8D0639)) {
      const v = r8d0639Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0639Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0639)[0]
    const v = r8d0639Of(key)!
    v.text = '污染'
    expect(r8d0639Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0639Of(bad)).toBeNull()
      expect(r8d0639Line(bad)).toBe('')
      expect(r8d0639Level(bad)).toBe(0)
      expect(isR8D0639(bad)).toBe(false)
    }
  })

  it('r8d0639Ids 与表键一致', () => {
    expect(r8d0639Ids()).toEqual(Object.keys(R8D0639))
  })

  it('r8d0639Level / isR8D0639 一致', () => {
    for (const key of Object.keys(R8D0639)) expect(r8d0639Level(key)).toBe(r8d0639Of(key)!.level)
    const hit = Object.keys(R8D0639).find((k) => r8d0639Level(k) >= 4)!
    expect(isR8D0639(hit)).toBe(true)
    expect(isR8D0639('nope')).toBe(false)
  })

  it('r8d0639Line 含文字', () => {
    const key = Object.keys(R8D0639)[0]
    expect(r8d0639Line(key)).toContain(r8d0639Of(key)!.text)
  })
})
