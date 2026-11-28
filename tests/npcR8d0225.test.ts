import { describe, it, expect } from 'vitest'
import { R8D0225, r8d0225Of, r8d0225Line, r8d0225Level, isR8D0225, r8d0225Ids } from '../shared/social/npcR8d0225'

describe('NPC 耐心性', () => {
  it('每人都有耐心性记录', () => {
    for (const key of Object.keys(R8D0225)) {
      const v = r8d0225Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0225Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0225)[0]
    const v = r8d0225Of(key)!
    v.text = '污染'
    expect(r8d0225Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0225Of(bad)).toBeNull()
      expect(r8d0225Line(bad)).toBe('')
      expect(r8d0225Level(bad)).toBe(0)
      expect(isR8D0225(bad)).toBe(false)
    }
  })

  it('r8d0225Ids 与表键一致', () => {
    expect(r8d0225Ids()).toEqual(Object.keys(R8D0225))
  })

  it('r8d0225Level / isR8D0225 一致', () => {
    for (const key of Object.keys(R8D0225)) expect(r8d0225Level(key)).toBe(r8d0225Of(key)!.level)
    const hit = Object.keys(R8D0225).find((k) => r8d0225Level(k) >= 5)!
    expect(isR8D0225(hit)).toBe(true)
    expect(isR8D0225('nope')).toBe(false)
  })

  it('r8d0225Line 含文字', () => {
    const key = Object.keys(R8D0225)[0]
    expect(r8d0225Line(key)).toContain(r8d0225Of(key)!.text)
  })
})
