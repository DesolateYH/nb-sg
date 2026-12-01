import { describe, it, expect } from 'vitest'
import { R8D2726, r8d2726Of, r8d2726Line, r8d2726Level, isR8D2726, r8d2726Ids } from '../shared/social/npcR8d2726'

describe('NPC 踏实朗', () => {
  it('每人都有踏实朗记录', () => {
    for (const key of Object.keys(R8D2726)) {
      const v = r8d2726Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2726Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2726)[0]
    const v = r8d2726Of(key)!
    v.text = '污染'
    expect(r8d2726Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2726Of(bad)).toBeNull()
      expect(r8d2726Line(bad)).toBe('')
      expect(r8d2726Level(bad)).toBe(0)
      expect(isR8D2726(bad)).toBe(false)
    }
  })

  it('r8d2726Ids 与表键一致', () => {
    expect(r8d2726Ids()).toEqual(Object.keys(R8D2726))
  })

  it('r8d2726Level / isR8D2726 一致', () => {
    for (const key of Object.keys(R8D2726)) expect(r8d2726Level(key)).toBe(r8d2726Of(key)!.level)
    const hit = Object.keys(R8D2726).find((k) => r8d2726Level(k) >= 1)!
    expect(isR8D2726(hit)).toBe(true)
    expect(isR8D2726('nope')).toBe(false)
  })

  it('r8d2726Line 含文字', () => {
    const key = Object.keys(R8D2726)[0]
    expect(r8d2726Line(key)).toContain(r8d2726Of(key)!.text)
  })
})
