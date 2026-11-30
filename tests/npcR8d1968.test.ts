import { describe, it, expect } from 'vitest'
import { R8D1968, r8d1968Of, r8d1968Line, r8d1968Level, isR8D1968, r8d1968Ids } from '../shared/social/npcR8d1968'

describe('NPC 勇猛怀', () => {
  it('每人都有勇猛怀记录', () => {
    for (const key of Object.keys(R8D1968)) {
      const v = r8d1968Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1968Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1968)[0]
    const v = r8d1968Of(key)!
    v.text = '污染'
    expect(r8d1968Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1968Of(bad)).toBeNull()
      expect(r8d1968Line(bad)).toBe('')
      expect(r8d1968Level(bad)).toBe(0)
      expect(isR8D1968(bad)).toBe(false)
    }
  })

  it('r8d1968Ids 与表键一致', () => {
    expect(r8d1968Ids()).toEqual(Object.keys(R8D1968))
  })

  it('r8d1968Level / isR8D1968 一致', () => {
    for (const key of Object.keys(R8D1968)) expect(r8d1968Level(key)).toBe(r8d1968Of(key)!.level)
    const hit = Object.keys(R8D1968).find((k) => r8d1968Level(k) >= 3)!
    expect(isR8D1968(hit)).toBe(true)
    expect(isR8D1968('nope')).toBe(false)
  })

  it('r8d1968Line 含文字', () => {
    const key = Object.keys(R8D1968)[0]
    expect(r8d1968Line(key)).toContain(r8d1968Of(key)!.text)
  })
})
