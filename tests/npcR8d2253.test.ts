import { describe, it, expect } from 'vitest'
import { R8D2253, r8d2253Of, r8d2253Line, r8d2253Level, isR8D2253, r8d2253Ids } from '../shared/social/npcR8d2253'

describe('NPC 刚直态', () => {
  it('每人都有刚直态记录', () => {
    for (const key of Object.keys(R8D2253)) {
      const v = r8d2253Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2253Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2253)[0]
    const v = r8d2253Of(key)!
    v.text = '污染'
    expect(r8d2253Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2253Of(bad)).toBeNull()
      expect(r8d2253Line(bad)).toBe('')
      expect(r8d2253Level(bad)).toBe(0)
      expect(isR8D2253(bad)).toBe(false)
    }
  })

  it('r8d2253Ids 与表键一致', () => {
    expect(r8d2253Ids()).toEqual(Object.keys(R8D2253))
  })

  it('r8d2253Level / isR8D2253 一致', () => {
    for (const key of Object.keys(R8D2253)) expect(r8d2253Level(key)).toBe(r8d2253Of(key)!.level)
    const hit = Object.keys(R8D2253).find((k) => r8d2253Level(k) >= 3)!
    expect(isR8D2253(hit)).toBe(true)
    expect(isR8D2253('nope')).toBe(false)
  })

  it('r8d2253Line 含文字', () => {
    const key = Object.keys(R8D2253)[0]
    expect(r8d2253Line(key)).toContain(r8d2253Of(key)!.text)
  })
})
