import { describe, it, expect } from 'vitest'
import { R8D0828, r8d0828Of, r8d0828Line, r8d0828Level, isR8D0828, r8d0828Ids } from '../shared/social/npcR8d0828'

describe('NPC 老实胆', () => {
  it('每人都有老实胆记录', () => {
    for (const key of Object.keys(R8D0828)) {
      const v = r8d0828Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0828Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0828)[0]
    const v = r8d0828Of(key)!
    v.text = '污染'
    expect(r8d0828Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0828Of(bad)).toBeNull()
      expect(r8d0828Line(bad)).toBe('')
      expect(r8d0828Level(bad)).toBe(0)
      expect(isR8D0828(bad)).toBe(false)
    }
  })

  it('r8d0828Ids 与表键一致', () => {
    expect(r8d0828Ids()).toEqual(Object.keys(R8D0828))
  })

  it('r8d0828Level / isR8D0828 一致', () => {
    for (const key of Object.keys(R8D0828)) expect(r8d0828Level(key)).toBe(r8d0828Of(key)!.level)
    const hit = Object.keys(R8D0828).find((k) => r8d0828Level(k) >= 3)!
    expect(isR8D0828(hit)).toBe(true)
    expect(isR8D0828('nope')).toBe(false)
  })

  it('r8d0828Line 含文字', () => {
    const key = Object.keys(R8D0828)[0]
    expect(r8d0828Line(key)).toContain(r8d0828Of(key)!.text)
  })
})
