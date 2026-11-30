import { describe, it, expect } from 'vitest'
import { R8D1266, r8d1266Of, r8d1266Line, r8d1266Level, isR8D1266, r8d1266Ids } from '../shared/social/npcR8d1266'

describe('NPC 自强意', () => {
  it('每人都有自强意记录', () => {
    for (const key of Object.keys(R8D1266)) {
      const v = r8d1266Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1266Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1266)[0]
    const v = r8d1266Of(key)!
    v.text = '污染'
    expect(r8d1266Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1266Of(bad)).toBeNull()
      expect(r8d1266Line(bad)).toBe('')
      expect(r8d1266Level(bad)).toBe(0)
      expect(isR8D1266(bad)).toBe(false)
    }
  })

  it('r8d1266Ids 与表键一致', () => {
    expect(r8d1266Ids()).toEqual(Object.keys(R8D1266))
  })

  it('r8d1266Level / isR8D1266 一致', () => {
    for (const key of Object.keys(R8D1266)) expect(r8d1266Level(key)).toBe(r8d1266Of(key)!.level)
    const hit = Object.keys(R8D1266).find((k) => r8d1266Level(k) >= 1)!
    expect(isR8D1266(hit)).toBe(true)
    expect(isR8D1266('nope')).toBe(false)
  })

  it('r8d1266Line 含文字', () => {
    const key = Object.keys(R8D1266)[0]
    expect(r8d1266Line(key)).toContain(r8d1266Of(key)!.text)
  })
})
