import { describe, it, expect } from 'vitest'
import { R8D1253, r8d1253Of, r8d1253Line, r8d1253Level, isR8D1253, r8d1253Ids } from '../shared/social/npcR8d1253'

describe('NPC 刚直意', () => {
  it('每人都有刚直意记录', () => {
    for (const key of Object.keys(R8D1253)) {
      const v = r8d1253Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1253Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1253)[0]
    const v = r8d1253Of(key)!
    v.text = '污染'
    expect(r8d1253Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1253Of(bad)).toBeNull()
      expect(r8d1253Line(bad)).toBe('')
      expect(r8d1253Level(bad)).toBe(0)
      expect(isR8D1253(bad)).toBe(false)
    }
  })

  it('r8d1253Ids 与表键一致', () => {
    expect(r8d1253Ids()).toEqual(Object.keys(R8D1253))
  })

  it('r8d1253Level / isR8D1253 一致', () => {
    for (const key of Object.keys(R8D1253)) expect(r8d1253Level(key)).toBe(r8d1253Of(key)!.level)
    const hit = Object.keys(R8D1253).find((k) => r8d1253Level(k) >= 3)!
    expect(isR8D1253(hit)).toBe(true)
    expect(isR8D1253('nope')).toBe(false)
  })

  it('r8d1253Line 含文字', () => {
    const key = Object.keys(R8D1253)[0]
    expect(r8d1253Line(key)).toContain(r8d1253Of(key)!.text)
  })
})
