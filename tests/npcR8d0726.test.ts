import { describe, it, expect } from 'vitest'
import { R8D0726, r8d0726Of, r8d0726Line, r8d0726Level, isR8D0726, r8d0726Ids } from '../shared/social/npcR8d0726'

describe('NPC 踏实骨', () => {
  it('每人都有踏实骨记录', () => {
    for (const key of Object.keys(R8D0726)) {
      const v = r8d0726Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0726Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0726)[0]
    const v = r8d0726Of(key)!
    v.text = '污染'
    expect(r8d0726Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0726Of(bad)).toBeNull()
      expect(r8d0726Line(bad)).toBe('')
      expect(r8d0726Level(bad)).toBe(0)
      expect(isR8D0726(bad)).toBe(false)
    }
  })

  it('r8d0726Ids 与表键一致', () => {
    expect(r8d0726Ids()).toEqual(Object.keys(R8D0726))
  })

  it('r8d0726Level / isR8D0726 一致', () => {
    for (const key of Object.keys(R8D0726)) expect(r8d0726Level(key)).toBe(r8d0726Of(key)!.level)
    const hit = Object.keys(R8D0726).find((k) => r8d0726Level(k) >= 1)!
    expect(isR8D0726(hit)).toBe(true)
    expect(isR8D0726('nope')).toBe(false)
  })

  it('r8d0726Line 含文字', () => {
    const key = Object.keys(R8D0726)[0]
    expect(r8d0726Line(key)).toContain(r8d0726Of(key)!.text)
  })
})
