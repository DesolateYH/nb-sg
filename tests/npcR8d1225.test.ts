import { describe, it, expect } from 'vitest'
import { R8D1225, r8d1225Of, r8d1225Line, r8d1225Level, isR8D1225, r8d1225Ids } from '../shared/social/npcR8d1225'

describe('NPC 耐心意', () => {
  it('每人都有耐心意记录', () => {
    for (const key of Object.keys(R8D1225)) {
      const v = r8d1225Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1225Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1225)[0]
    const v = r8d1225Of(key)!
    v.text = '污染'
    expect(r8d1225Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1225Of(bad)).toBeNull()
      expect(r8d1225Line(bad)).toBe('')
      expect(r8d1225Level(bad)).toBe(0)
      expect(isR8D1225(bad)).toBe(false)
    }
  })

  it('r8d1225Ids 与表键一致', () => {
    expect(r8d1225Ids()).toEqual(Object.keys(R8D1225))
  })

  it('r8d1225Level / isR8D1225 一致', () => {
    for (const key of Object.keys(R8D1225)) expect(r8d1225Level(key)).toBe(r8d1225Of(key)!.level)
    const hit = Object.keys(R8D1225).find((k) => r8d1225Level(k) >= 5)!
    expect(isR8D1225(hit)).toBe(true)
    expect(isR8D1225('nope')).toBe(false)
  })

  it('r8d1225Line 含文字', () => {
    const key = Object.keys(R8D1225)[0]
    expect(r8d1225Line(key)).toContain(r8d1225Of(key)!.text)
  })
})
